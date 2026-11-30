import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync } from "node:fs";

const client = new Anthropic();

// IDs saved by create-skills.ts (skills live at the repo root: claude-FDE-training/skills)
const idsFile = new URL("../../skills/skill-ids.json", import.meta.url);
const ids: Record<string, string> = JSON.parse(readFileSync(idsFile, "utf8"));

const skills = Object.values(ids).map((skill_id) => ({
  type: "custom" as const,
  skill_id,
  version: "latest",
}));

// One test prompt per skill. All three skills are loaded; Claude picks the one that fits.
const prompts: Record<string, string> = {
  "prototype-spec-writer":
    "Write a prototype spec: food bank volunteers want to see which pantry shelves are running low so they know what to restock before a distribution day.",
  "spec-reviewer":
    "Review this spec. Product requirement: Mobile app for iPhone and Android 15+. Patients sign in with Google or Apple, " +
    "find the nearest community health clinic, and see real-time wait times. " +
    "Acceptance tests: 1. A patient can view wait times as they are updated. " +
    "2. A patient can find their clinic easily. " +
    "3. A patient can share household income and insurance status ahead of time for a clear understanding of cost.",
  "ux-design-spec":
    "Write the UX design spec for the food bank restock app: volunteers check shelf levels on their phones in a dim warehouse, and the pantry coordinator updates stock counts.",
};

for (const [skill, prompt] of Object.entries(prompts)) {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
  let containerId: string | undefined;
  let response: Anthropic.Message;

  // Skills are GA: standard client.messages.create, no beta header.
  // Code execution turns can pause; send the paused turn back to let it finish.
  while (true) {
    response = await client.messages.create({
      model: "claude-opus-5",
      max_tokens: 16000,
      container: { id: containerId, skills },
      tools: [{ type: "code_execution_20260521", name: "code_execution" }],
      messages,
    });
    containerId = response.container?.id;
    if (response.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: response.content });
  }

  console.log(`\n===== ${skill} (stop_reason: ${response.stop_reason}) =====`);
  for (const block of response.content) {
    if (block.type === "server_tool_use") {
      console.log(`[${block.name}] ${JSON.stringify(block.input).slice(0, 150)}`);
    } else if (block.type === "text") {
      console.log(block.text);
    }
  }
  console.log(`[usage: ${response.usage.input_tokens} in / ${response.usage.output_tokens} out]`);
}
