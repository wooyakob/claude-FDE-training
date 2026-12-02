// Chat completion through the Capella Model Service (an OpenAI-compatible API).
// Run: node capella-hello.ts
import "dotenv/config";

const endpoint = process.env.HAIKU_MODEL_ENDPOINT;
const apiKey = process.env.HAIKU_MODEL_API_KEY;
const model = process.env.HAIKU_MODEL_NAME;
const modelRef = process.env.HAIKU_MODEL_ID; // optional: pins a specific deployment

if (!endpoint || !apiKey) {
  console.error("Set MODEL_ENDPOINT and MODEL_API_KEY in .env");
  process.exit(1);
}

const res = await fetch(`${endpoint}/v1/chat/completions`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    ...(modelRef && { "X-cb-model-ref": modelRef }),
  },
  body: JSON.stringify({
    model,
    messages: [{ role: "user", content: "Hello, Claude" }],
    max_completion_tokens: 256,
  }),
});

if (!res.ok) {
  console.error(`HTTP ${res.status}: ${await res.text()}`);
  process.exit(1);
}

const data = await res.json();
console.log(data.choices[0].message.content);
console.log("usage:", data.usage);
