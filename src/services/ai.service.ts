
import gemini from "../config/gemini.js";
import { taskTools } from "../config/ai-tools.js";
import { executeTaskTool } from "./ai-tool.service.js";
import { FunctionCallingConfigMode } from "@google/genai";

export const generateAIResponse = async (
  message: string
): Promise<string> => {
  // First request: Ask Gemini to select a tool.
  const response = await gemini.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: message,
    config: {
      tools: [{ functionDeclarations: taskTools }],
      toolConfig: {
        functionCallingConfig: {
          mode: FunctionCallingConfigMode.ANY,
        },
      },
    },
  });

  const functionCalls = response.functionCalls;

  if (!functionCalls?.length) {
    return response.text ?? "";
  }

  // Preserve Gemini's original function-call message.
  const modelContent = response.candidates?.[0]?.content;

  if (!modelContent) {
    throw new Error("Gemini function-call content is missing");
  }

  // Execute requested tools in our backend.
  const functionResponses = [];

  for (const functionCall of functionCalls) {
    if (!functionCall.name) {
      continue;
    }

    console.log("Executing tool:", functionCall.name);

    const result = await executeTaskTool(
      functionCall.name,
      functionCall.args ?? {}
    );

    console.log("Tool execution result:", result);

    functionResponses.push({
      functionResponse: {
        name: functionCall.name,
        id: functionCall.id,
        response: {
          output: result,
        },
      },
    });
  }

  // Second request: Send execution results back to Gemini.
  const finalResponse = await gemini.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [{ text: message }],
      },
      modelContent,
      {
        role: "user",
        parts: functionResponses,
      },
    ],
    config: {
      tools: [{ functionDeclarations: taskTools }],
    },
  });

  return finalResponse.text ?? "Task operation completed.";
};
