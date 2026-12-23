import {
  FunctionCallingConfigMode,
  type Content,
  type Part,
} from "@google/genai";

import gemini from "../config/gemini.js";
import { taskTools } from "../config/ai-tools.js";
import { executeTaskTool } from "./ai-tool.service.js";

const MAX_ITERATIONS = 5;


const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000;


const generateWithRetry = async (
  contents: Content[]
) => {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents,
        config: {
          tools: [{ functionDeclarations: taskTools }],
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingConfigMode.AUTO,
            },
          },
        },
      });

      return response;
    } catch (error) {
      if (attempt === MAX_RETRIES) {
        throw error;
      }

      const delay = INITIAL_RETRY_DELAY * 2 ** attempt;

      console.log(
        `Gemini request failed. Retrying in ${delay / 1000} seconds...`
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error("Gemini request failed after maximum retries");
};

export const generateAIResponse = async (
  message: string
): Promise<string> => {
  // Store the complete conversation history.
  const contents: Content[] = [
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  // Start the AI Agent Loop.
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    console.log(`AI Agent Iteration: ${iteration + 1}`);

    // Send conversation history to Gemini.
    const response = await generateWithRetry(contents);
    const functionCalls = response.functionCalls;

    // Stop when Gemini returns a normal text response.
    if (!functionCalls?.length) {
      console.log("AI Agent completed.");

      return response.text ?? "Task completed.";
    }

    // Preserve Gemini's function-call message.
    const modelContent = response.candidates?.[0]?.content;

    if (!modelContent) {
      throw new Error("Gemini function-call content is missing");
    }

    contents.push(modelContent);

    // Prepare function responses.
    const functionResponses: Part[] = [];

    // Execute every requested tool.
    for (const functionCall of functionCalls) {
      if (!functionCall.name) {
        continue;
      }

      console.log("Executing tool:", functionCall.name);
      console.log("Tool arguments:", functionCall.args);

      const result = await executeTaskTool(
        functionCall.name,
        functionCall.args ?? {}
      );

      console.log("Tool execution result:", result);

      // Prepare the result to send back to Gemini.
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

    if (functionResponses.length === 0) {
      throw new Error("No valid function calls could be executed");
    }

    // Add tool execution results to conversation history.
    contents.push({
      role: "user",
      parts: functionResponses,
    });
  }

  // Stop if the maximum number of iterations is reached.
  console.log("Maximum AI Agent iterations reached.");

  return "I couldn't complete the request within the maximum number of iterations.";
};