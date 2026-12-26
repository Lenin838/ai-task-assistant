
import {
  FunctionCallingConfigMode,
  type Content,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";

import gemini from "../config/gemini.js";
import {
  getMCPTools,
  callMCPTool,
  getMCPPrompt,
  readMCPResource,
} from "../mcp/mcp-client.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

const MAX_ITERATIONS = 5;

const MAX_RETRIES = 3;
const INITIAL_RETRY_DELAY = 1000;

// Convert MCP tool definitions into Gemini function declarations.
const getGeminiToolDeclarations = async (): Promise<
  FunctionDeclaration[]
> => {
  const mcpTools = await getMCPTools();

  return mcpTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parametersJsonSchema:
      tool.inputSchema as FunctionDeclaration["parametersJsonSchema"],
  }));
};

// Retry Gemini requests when they fail.
const generateWithRetry = async (
  contents: Content[],
  tools: FunctionDeclaration[]
) => {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents,
        config: {
          tools: [{ functionDeclarations: tools }],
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
  // Discover MCP tools.
  const tools = await getGeminiToolDeclarations();

  console.log(
    "Gemini received MCP tools:",
    tools.map((tool) => tool.name)
  );

  // Store conversation history.
  const contents: Content[] = [
    {
      role: "user",
      parts: [{ text: message }],
    },
  ];

  // Start the AI Agent Loop.
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    console.log(`AI Agent Iteration: ${iteration + 1}`);

    const response = await generateWithRetry(contents, tools);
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

    const functionResponses: Part[] = [];

    // Execute tools through the MCP Client.
    for (const functionCall of functionCalls) {
      if (!functionCall.name) {
        continue;
      }

      console.log("Executing MCP tool:", functionCall.name);
      console.log("Tool arguments:", functionCall.args);

      const mcpResult = (await callMCPTool(
      functionCall.name,
      functionCall.args ?? {}
    )) as CallToolResult;

    // Extract text returned by the MCP Server.
    const toolOutput = mcpResult.content
      .filter((item) => item.type === "text")
      .map((item) => item.text)
      .join("\n");

      console.log("MCP Tool Result:", toolOutput);

      functionResponses.push({
        functionResponse: {
          name: functionCall.name,
          id: functionCall.id,
          response: {
            output: toolOutput,
            isError: Boolean(mcpResult.isError),
          },
        },
      });
    }

    if (functionResponses.length === 0) {
      throw new Error("No valid function calls could be executed");
    }

    // Send MCP tool results back to Gemini.
    contents.push({
      role: "user",
      parts: functionResponses,
    });
  }

  console.log("Maximum AI Agent iterations reached.");

  return "I couldn't complete the request within the maximum number of iterations.";
};

export const analyzeTaskProgress = async (): Promise<string> => {
  try {
    // 1. Retrieve the MCP Prompt
    const prompt = await getMCPPrompt("analyze_task_progress");

    const promptText = prompt.messages
      .map((message) => {
        if (message.content.type === "text") {
          return message.content.text;
        }

        return "";
      })
      .join("\n");

    // 2. Retrieve task data from the MCP Resource
    const resource = await readMCPResource("tasks://all");

    const taskData = resource.contents
      .map((item) => {
        if ("text" in item) {
          return item.text;
        }

        return "";
      })
      .join("\n");

    // 3. Combine prompt instructions and task data
    const analysisInput = `
${promptText}

Here is the actual task data:

${taskData}
    `;

    // 4. Send everything to Gemini
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: analysisInput,
    });

    return response.text ?? "Unable to analyze task progress.";
  } catch (error) {
    console.error("Task progress analysis failed:", error);
    throw error;
  }
};
