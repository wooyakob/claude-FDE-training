import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const prompt =
  "In one paragraph, what does a Forward Deployed Engineer do and what are the three most important skills they should have?";

const models = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"];

for (const model of models) {
  const start = Date.now();
  const response = await client.messages.create({
    model,
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });
  const ms = Date.now() - start;

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  console.log(`\n=== ${model} (${ms} ms, stop: ${response.stop_reason}) ===`);
  console.log(response.usage); // response.usage gives you the input and output tokens straight back from the API, which is what your bill is calculated on.
  console.log(text);
}
