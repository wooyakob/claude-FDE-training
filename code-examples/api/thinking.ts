import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const client = new Anthropic();

// Hardcoded lookup. In a real app, this would hit a weather API.
const WEATHER: Record<string, string> = {
  "san francisco": "58F, foggy, wind 15mph",
  monterey: "61F, overcast, clearing by afternoon",
  "santa cruz": "64F, sunny",
  napa: "78F, sunny",
  "south lake tahoe": "41F, snow showers, chain controls on US-50",
  mendocino: "55F, rain",
  "paso robles": "82F, sunny",
};

function getWeather(city: string): string {
  return `Weather in ${city}: ${WEATHER[city.toLowerCase()] ?? "70F, clear"}`;
}

const weatherTool = betaZodTool({
  name: "get_weather",
  description: "Get the current weather for a city.",
  inputSchema: z.object({
    city: z.string().describe("City name"),
  }),
  run: async ({ city }) => getWeather(city),
});

const runner = client.beta.messages.toolRunner({
  model: "claude-opus-5",
  max_tokens: 16000,
  thinking: { type: "adaptive", display: "summarized" }, // summarized = return the reasoning text
  output_config: { effort: "high" }, // low | medium | high | xhigh | max
  tools: [weatherTool],
  messages: [
    {
      role: "user",
      content:
        "Plan a road trip out of San Francisco with two stops, " +
        "weighing weather and drive time.",
    },
  ],
});

// Iterate the runner to see every turn: thinking -> text -> tool calls,
// then the next turn after the SDK sends the tool results back.
let turn = 0;
for await (const message of runner) {
  console.log(`\n===== turn ${++turn} (stop_reason: ${message.stop_reason}) =====`);
  for (const block of message.content) {
    if (block.type === "thinking") {
      console.log(`[thinking]\n${block.thinking}\n`);
    } else if (block.type === "text") {
      console.log(`[text]\n${block.text}\n`);
    } else if (block.type === "tool_use") {
      const result = getWeather((block.input as { city: string }).city);
      console.log(`[tool_use] ${block.name}(${JSON.stringify(block.input)}) -> ${result}`);
    }
  }
  console.log(`[usage: ${message.usage.input_tokens} in / ${message.usage.output_tokens} out]`);
}
