Bugs:
1. create-skills.ts:38-52 and managed-agent.ts:14-44: IDs are written to disk only after every create succeeds. If a later create fails, the earlier IDs are lost and the next run makes duplicates. The fix is to save after each create.
2. mcp.ts:48-51: the warm-up callTool result isn't checked for isError. With bad Couchbase credentials, the script still prints "connected" and the real error ends up buried in the model output.
3. agent-loop.ts:32,58: an unknown tool name throws and stops the whole loop. The usual pattern is to send back a tool_result with is_error: true so Claude can recover. That matters here because this file is a teaching example.
4. use-skills.ts:9: if create-skills.ts hasn't been run, you get a raw ENOENT stack trace instead of a clear message.
5. create-skills.ts:18-22: dotfiles such as .DS_Store get uploaded along with the skill.

Readability:
- thinking.ts:60-61: calls getWeather a second time just to log it. That gives the wrong picture of how the tool runner works.
- managed-agent.ts:88-92: a plain break sits next to break loop. They look almost the same but do opposite things.
- use-skills.ts: the prompt labels look like the names of the skill being used, but every skill is loaded for every prompt.
- agent-loop.ts and use-skills.ts: both use while (true) with no turn cap, so a model that keeps calling tools runs and spends tokens forever.
- model-eval.ts: one failing model stops the comparison for the rest.

Nits:
- Model IDs aren't consistent: model-eval.ts uses claude-*-5-5, while the other files use claude-sonnet-5 / claude-opus-5.
- The two code_execution tool versions differ.
- Nothing type-checks the .ts files.
- managed-agent-ids.json and skills/skill-ids.json are committed, so anyone else running the scripts would reuse your workspace's IDs.