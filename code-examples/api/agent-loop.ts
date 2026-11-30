import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// The tools array tells Claude what's available:
// a name, a description, and a JSON schema for the inputs.
const tools: Anthropic.Tool[] = [
  {
    name: "get_weather",
    description: "Get the current weather for a city.",
    input_schema: {
      type: "object",
      properties: {
        city: {
          type: "string",
          description: "The city to get weather for",
        },
      },
      required: ["city"],
    },
  },
];

// runTool is just a hardcoded lookup.
// In a real app, this would hit your database, an API, whatever.
function runTool(name: string, input: unknown): string {
  if (name === "get_weather") {
    const { city } = input as { city: string };
    return `Weather in ${city}: 95F, sunny`;
  }
  throw new Error(`Unknown tool: ${name}`);
}

const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "What should I wear in Austin today?" },
];

// The agent loop. Each iteration sends messages to Claude
// and switches on the response's stop reason.
while (true) {
  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    tools,
    messages,
  });

  if (response.stop_reason === "tool_use") {
    // Find the tool use blocks in the response and run each one.
    const toolResults: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        console.log(`[tool] ${block.name}(${JSON.stringify(block.input)})`);
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: runTool(block.name, block.input),
        });
      }
    }

    // Push the assistant's response and our tool results
    // back into messages, then loop again so Claude can answer.
    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: toolResults });
    continue;
  }

  // end_turn (or anything else, e.g. max_tokens / refusal): print the text and stop.
  if (response.stop_reason !== "end_turn") {
    console.warn(`[stopped: ${response.stop_reason}]`);
  }
  for (const block of response.content) {
    if (block.type === "text") console.log(block.text);
  }
  break;
}
