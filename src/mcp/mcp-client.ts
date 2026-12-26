
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const mcpClient = new Client({
  name: "ai-task-assistant",
  version: "1.0.0",
});

const transport = new StdioClientTransport({
  command: "npx",
  args: ["tsx", "src/index.ts"],
  cwd: "C:\\MERN_STACK\\AI Task Assistant\\task-mcp-server",
});

export const connectMCPServer = async (): Promise<void> => {
  try {
    await mcpClient.connect(transport);

    console.log("Connected to Task MCP Server successfully");
  } catch (error) {
    console.error("Failed to connect to Task MCP Server:", error);
    throw error;
  }
};

export const getMCPTools = async () => {
  try {
    const response = await mcpClient.listTools();

    console.log(`Discovered ${response.tools.length} MCP tools`);

    return response.tools;
  } catch (error) {
    console.error("Failed to retrieve MCP tools:", error);
    throw error;
  }
};

export const callMCPTool = async (
  toolName: string,
  args: Record<string, unknown>
) => {
  try {
    const response = await mcpClient.callTool({
      name: toolName,
      arguments: args,
    });

    console.log(`MCP Tool Executed: ${toolName}`);

    return response;
  } catch (error) {
    console.error(`Failed to execute MCP Tool: ${toolName}`, error);
    throw error;
  }
};


// Discover available MCP Prompts
export const getMCPPrompts = async () => {
  try {
    const response = await mcpClient.listPrompts();

    console.log(`Discovered ${response.prompts.length} MCP prompts`);

    return response.prompts;
  } catch (error) {
    console.error("Failed to retrieve MCP prompts:", error);
    throw error;
  }
};

// Retrieve a specific MCP Prompt
export const getMCPPrompt = async (
  promptName: string,
  args?: Record<string, string>
) => {
  try {
    const response = await mcpClient.getPrompt({
      name: promptName,
      arguments: args,
    });

    console.log(`MCP Prompt Retrieved: ${promptName}`);

    return response;
  } catch (error) {
    console.error(`Failed to retrieve MCP Prompt: ${promptName}`, error);
    throw error;
  }
};

export const readMCPResource = async (uri: string) => {
  try {
    const response = await mcpClient.readResource({
      uri,
    });

    console.log(`MCP Resource Read: ${uri}`);

    return response;
  } catch (error) {
    console.error(`Failed to read MCP Resource: ${uri}`, error);
    throw error;
  }
};