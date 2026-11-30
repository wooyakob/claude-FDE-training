import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

import { betaZodTool } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const client = new Anthropic();

// Hardcoded lookups, same idea as runTool in agent-loop.ts.
// In a real app, these would hit a weather API.
function getWeather(city: string): string {
  console.log(`[tool] get_weather(${city})`);
  return `Weather in ${city} today: 58F, partly cloudy`;
}

function getForecast(city: string): string {
  console.log(`[tool] get_forecast(${city})`);
  return `Forecast for ${city}: Tue 62F sunny, Wed 45F snow showers, Thu 50F windy`;
}

// Wrap the same two lookups we ran by hand, each with a short Zod schema
const weatherTool = betaZodTool({
  name: "get_weather",
  description: "Get today's current weather for a city.",
  inputSchema: z.object({
    city: z.string().describe("The city to check"),
  }),
  run: async ({ city }) => getWeather(city),
});

const forecastTool = betaZodTool({
  name: "get_forecast",
  description: "Get the weather forecast for the next few days for a city.",
  inputSchema: z.object({
    city: z.string().describe("The city to check"),
  }),
  run: async ({ city }) => getForecast(city),
});

const runner = client.beta.messages.toolRunner({
  model: "claude-sonnet-5",
  max_tokens: 1024,
  messages: [
    {
      role: "user",
      content:
        "I'm packing for a three-day trip to San Diego. What's the weather today and over the next few days?",
    },
  ],
  tools: [weatherTool, forecastTool],
});

// Await the runner to get the final message after all the tool ping-pong has settled
const finalMessage = await runner;

if (finalMessage.stop_reason !== "end_turn") {
  console.warn(`[stopped: ${finalMessage.stop_reason}]`);
}
for (const block of finalMessage.content) {
  if (block.type === "text") console.log(block.text);
}

