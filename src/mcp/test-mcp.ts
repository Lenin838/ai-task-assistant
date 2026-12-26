import {
  connectMCPServer,
  readMCPResource,
} from "./mcp-client.js";

const testMCPResource = async () => {
  try {
    // Connect to MCP Server
    await connectMCPServer();

    // Read all tasks from MCP Resource
    console.log("\nTesting MCP Resource Reading...");

    const resource = await readMCPResource("tasks://all");

    console.log(
      "Retrieved MCP Resource:",
      JSON.stringify(resource, null, 2)
    );
  } catch (error) {
    console.error("MCP Resource Test Failed:", error);
  }
};

testMCPResource();