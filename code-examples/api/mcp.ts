import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { mcpTools } from "@anthropic-ai/sdk/helpers/beta/mcp";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Anthropic();

const { CB_CONNECTION_STRING, CB_USERNAME, CB_PASSWORD } = process.env;
if (!CB_CONNECTION_STRING || !CB_USERNAME || !CB_PASSWORD) {
  console.error("Add CB_CONNECTION_STRING, CB_USERNAME and CB_PASSWORD to .env");
  process.exit(1);
}

// Start the Couchbase MCP server locally over stdio (nothing exposed publicly).
// Read-only mode: the server refuses every write tool.
const transport = new StdioClientTransport({
  command: "uvx",
  args: ["couchbase-mcp-server"],
  env: {
    PATH: process.env.PATH ?? "",
    CB_CONNECTION_STRING,
    CB_USERNAME,
    CB_PASSWORD,
    CB_MCP_READ_ONLY_MODE: "true",
  },
});
const mcp = new Client({ name: "claude-fde-training", version: "1.0.0" });
await mcp.connect(transport);

try {
  // List the server's tools, keep only the bucket/scope/collection ones,
  // and wrap them so the tool runner can call them.
  const ALLOWED = new Set([
    "get_buckets_in_cluster",
    "get_scopes_in_bucket",
    "get_collections_in_scope",
    "get_scopes_and_collections_in_bucket",
  ]);
  const tools = (await mcp.listTools()).tools.filter((t) => ALLOWED.has(t.name));
  console.log(`[mcp] ${tools.length} tools: ${tools.map((t) => t.name).join(", ")}`);

  // Warm up: the server only connects to Couchbase on the first tool call, and a
  // Capella bootstrap can take minutes - longer than the MCP client's 60s default
  // request timeout. Connect once here with a long timeout so Claude's calls are fast.
  console.log("[mcp] connecting to Couchbase (can take a few minutes)...");
  const started = Date.now();
  await mcp.callTool({ name: "get_buckets_in_cluster", arguments: {} }, undefined, {
    timeout: 5 * 60_000,
  });
  console.log(`[mcp] connected in ${Math.round((Date.now() - started) / 1000)}s`);

  const runner = client.beta.messages.toolRunner({
    model: "claude-opus-5",
    max_tokens: 16000,
    // Cast: the MCP SDK's callTool type also allows a legacy { toolResult } shape that
    // the helper doesn't accept. Current servers (including Couchbase's) return { content }.
    tools: mcpTools(tools, mcp as unknown as Parameters<typeof mcpTools>[1]),
    messages: [
      {
        role: "user",
        content:
          "What buckets, scopes and collections are in this Couchbase cluster?",
      },
    ],
  });

  // Print every turn: text, each MCP tool call, then the final answer.
  let turn = 0;
  for await (const message of runner) {
    console.log(`\n===== turn ${++turn} (stop_reason: ${message.stop_reason}) =====`);
    for (const block of message.content) {
      if (block.type === "text") console.log(block.text);
      else if (block.type === "tool_use") {
        console.log(`[tool_use] ${block.name}(${JSON.stringify(block.input)})`);
      }
    }
    console.log(`[usage: ${message.usage.input_tokens} in / ${message.usage.output_tokens} out]`);
  }
} finally {
  await mcp.close();
}
