import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const client = new Anthropic();

// Agents and environments persist on Anthropic's side: create them once,
// save the IDs, and reuse them on later runs instead of making duplicates.
const IDS_FILE = new URL("./managed-agent-ids.json", import.meta.url);
const ids: { agentId?: string; environmentId?: string } = existsSync(IDS_FILE)
  ? JSON.parse(readFileSync(IDS_FILE, "utf8"))
  : {};

if (!ids.agentId) {
  const agent = await client.beta.agents.create({
    name: "Line Counter",
    model: "claude-opus-5",
    system: "You are a helpful agent that completes small file tasks.",
    tools: [
      {
        type: "agent_toolset_20260401",
        default_config: { enabled: true },
        // This job doesn't need the web
        configs: [
          { name: "web_fetch", enabled: false },
          { name: "web_search", enabled: false },
        ],
      },
    ],
  });
  ids.agentId = agent.id;
  console.log(`[created agent] ${agent.id}`);
}

if (!ids.environmentId) {
  const environment = await client.beta.environments.create({
    name: "line-counter-env",
    config: { type: "cloud", networking: { type: "limited" } },
  });
  ids.environmentId = environment.id;
  console.log(`[created environment] ${environment.id}`);
}

writeFileSync(IDS_FILE, JSON.stringify(ids, null, 2) + "\n");

// A session is one run of the agent in its own sandbox container.
const session = await client.beta.sessions.create({
  agent: ids.agentId,
  environment_id: ids.environmentId,
  title: "Count lines demo",
});
console.log(`[session] ${session.id}`);
console.log(`[trace] https://platform.claude.com/workspaces/default/sessions/${session.id}\n`);

// Stream first, then send the kickoff, so no early events are missed.
const stream = await client.beta.sessions.events.stream(session.id);
await client.beta.sessions.events.send(session.id, {
  events: [
    {
      type: "user.message",
      content: [
        {
          type: "text",
          text: "Create a file in the temp directory, count its lines, and report back.",
        },
      ],
    },
  ],
});

loop: for await (const event of stream) {
  switch (event.type) {
    case "agent.message":
      for (const block of event.content) {
        if (block.type === "text") process.stdout.write(block.text);
      }
      break;
    case "agent.tool_use":
      console.log(`\n[tool] ${event.name} ${JSON.stringify(event.input).slice(0, 150)}`);
      if (event.evaluated_permission === "ask") {
        // Paused for approval. No one is watching this demo, so deny.
        console.log(`[tool] ${event.name} needs approval - denying (unattended run)`);
        await client.beta.sessions.events.send(session.id, {
          events: [{ type: "user.tool_confirmation", tool_use_id: event.id, result: "deny" }],
        });
      }
      break;
    case "session.status_idle":
      // Idle with requires_action means it's waiting on us; anything else is done.
      if (event.stop_reason.type === "requires_action") break;
      console.log(`\n--- Agent done (${event.stop_reason.type}) ---`);
      break loop;
    case "session.status_terminated":
      console.log("\n--- Session terminated ---");
      break loop;
  }
}
