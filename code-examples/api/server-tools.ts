import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Print every block so we can see what server tools return.
// Unknown block types print their raw JSON (truncated).
function printResponse(label: string, response: Anthropic.Message) {
  console.log(`\n===== ${label} (stop_reason: ${response.stop_reason}) =====`);
  for (const block of response.content) {
    switch (block.type) {
      case "server_tool_use":
        console.log(`[server_tool_use] ${block.name} — ${JSON.stringify(block.input)}`);
        break;
      case "web_search_tool_result":
        if (Array.isArray(block.content)) {
          for (const r of block.content) console.log(`  [result] ${r.title} — ${r.url}`);
        } else {
          console.log(`  [web_search error] ${block.content.error_code}`);
        }
        break;
      case "bash_code_execution_tool_result":
        if (block.content.type === "bash_code_execution_result") {
          console.log(`  [stdout] ${block.content.stdout}`);
          if (block.content.stderr) console.log(`  [stderr] ${block.content.stderr}`);
        } else {
          console.log(`  [code_execution error] ${JSON.stringify(block.content)}`);
        }
        break;
      case "thinking":
        if (block.thinking) console.log(`[thinking]\n${block.thinking}`);
        break;
      case "text":
        console.log(block.text);
        break;
      default:
        console.log(`[${block.type}] ${JSON.stringify(block).slice(0, 300)}`);
    }
  }
  console.log(`[usage: ${response.usage.input_tokens} in / ${response.usage.output_tokens} out]`);
}

// Call 1: web search — Anthropic runs the search server-side
const searchResponse = await client.messages.create({
  model: "claude-opus-5",
  max_tokens: 1024,
  tools: [{ type: "web_search_20260209", name: "web_search" }],
  messages: [
    { role: "user", content: "Who is the CEO of Couchbase?" },
  ],
});
printResponse("web search", searchResponse);

// Call 2: code execution — Claude writes and runs Python in a sandbox
const codeResponse = await client.messages.create({
  model: "claude-opus-5",
  max_tokens: 1024,
  tools: [{ type: "code_execution_20260120", name: "code_execution" }],
  messages: [
    {
      role: "user",
      content: "Calculate the mean and standard deviation of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]",
    },
  ],
});
printResponse("code execution", codeResponse);
