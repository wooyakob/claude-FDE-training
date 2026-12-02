import asyncio
import re
import sys
from pathlib import Path

from anthropic import AsyncAnthropic
from dotenv import load_dotenv
from prompt_toolkit import PromptSession
from prompt_toolkit.completion import Completer, Completion
from prompt_toolkit.filters import completion_is_selected
from prompt_toolkit.key_binding import KeyBindings

from mcp import types
from mcp_client import MCPClient

# Use mcp/.env if present, else reuse ANTHROPIC_API_KEY from ../api/.env
here = Path(__file__).parent
load_dotenv(here / ".env")
load_dotenv(here.parent / "api" / ".env")

MODEL = "claude-haiku-5-5"


def to_anthropic_tools(mcp_tools) -> list[dict]:
    return [
        {"name": t.name, "description": t.description or "", "input_schema": t.input_schema}
        for t in mcp_tools
    ]


class ChatCompleter(Completer):
    """Suggest /prompt names at the start of a line, and doc ids after @ or a /prompt."""

    def __init__(self, doc_ids: list[str], prompts: list[types.Prompt]):
        self.doc_ids = doc_ids
        self.prompts = prompts

    def get_completions(self, document, complete_event):
        text = document.text_before_cursor

        if match := re.fullmatch(r"/(\w*)", text):
            prefix = match.group(1)
            for p in self.prompts:
                if p.name.startswith(prefix):
                    # Trailing space so the document menu opens right after picking a prompt
                    text = p.name + " " if p.arguments else p.name
                    yield Completion(text, start_position=-len(prefix), display=p.name, display_meta=p.description)
            return

        match = re.fullmatch(r"/\w+ (\S*)", text) or re.search(r"@([\w.\-]*)$", text)
        if not match:
            return
        prefix = match.group(1)
        for doc_id in self.doc_ids:
            if doc_id.startswith(prefix):
                yield Completion(doc_id, start_position=-len(prefix))


def make_key_bindings() -> KeyBindings:
    kb = KeyBindings()

    @kb.add("enter", filter=completion_is_selected)
    def _(event):
        """Enter on a highlighted menu item picks it instead of submitting the line."""
        buffer = event.current_buffer
        buffer.apply_completion(buffer.complete_state.current_completion)

    return kb


def reopen_menu_after_prompt(buffer):
    """After '/format ' is inserted, open the document menu without extra typing."""
    if re.fullmatch(r"/\w+ ", buffer.text) and buffer.complete_state is None:
        buffer.start_completion(select_first=False)


async def run_prompt_command(mcp: MCPClient, query: str, prompts: list[types.Prompt]) -> list[dict] | None:
    """Turn '/format plan.md' into the messages from the server's 'format' prompt."""
    parts = query[1:].split()
    if not parts:
        print(f"  (prompts: {', '.join('/' + p.name for p in prompts)})")
        return None
    name, *values = parts
    prompt = next((p for p in prompts if p.name == name), None)
    if prompt is None:
        print(f"  (no prompt named /{name}. Available: {', '.join('/' + p.name for p in prompts)})")
        return None

    arg_defs = prompt.arguments or []
    missing = [a.name for a in arg_defs[len(values):] if a.required]
    if missing or len(values) > len(arg_defs):
        usage = " ".join(f"<{a.name}>" for a in arg_defs)
        print(f"  (usage: /{name} {usage})")
        return None

    args = {a.name: v for a, v in zip(arg_defs, values)}
    try:
        prompt_messages = await mcp.get_prompt(name, args)
    except Exception as e:
        print(f"  (prompt failed: {e})")
        return None
    print(f"  [running /{name} {' '.join(values)}]")
    return [
        {"role": m.role, "content": m.content.text}
        for m in prompt_messages
        if m.content.type == "text"
    ]


async def add_mentioned_docs(mcp: MCPClient, query: str) -> str:
    """Put the contents of any @doc_id mentioned in the query into the prompt."""
    mentions = [m.rstrip(".") for m in re.findall(r"@([\w.\-]+)", query)]
    if not mentions:
        return query

    doc_ids = await mcp.read_resource("docs://documents")
    context = []
    for doc_id in dict.fromkeys(mentions):  # dedupe, keep order
        if doc_id not in doc_ids:
            print(f"  (no document named {doc_id})")
            continue
        content = await mcp.read_resource(f"docs://documents/{doc_id}")
        print(f"  [attached {doc_id}]")
        context.append(f'<document id="{doc_id}">\n{content}\n</document>')

    if not context:
        return query
    return (
        "The user mentioned these documents with @. Their contents are below, "
        "so you don't need a tool to read them.\n\n"
        + "\n".join(context)
        + f"\n\n{query}"
    )


async def run_turn(claude: AsyncAnthropic, mcp: MCPClient, tools: list[dict], messages: list):
    """Call Claude, run any MCP tool calls it asks for, repeat until it's done."""
    while True:
        response = await claude.beta.messages.create(
            model=MODEL,
            max_tokens=16000,
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            tools=tools,
            messages=messages,
        )
        # Keep the full content (incl. thinking blocks) in history
        messages.append({"role": "assistant", "content": response.content})

        for block in response.content:
            if block.type == "text":
                print(f"\nClaude: {block.text}")

        if response.stop_reason == "refusal":
            print("\n[Claude declined this request]")
            return
        if response.stop_reason != "tool_use":
            return

        results = []
        for block in response.content:
            if block.type != "tool_use":
                continue
            print(f"  -> {block.name}({block.input})")
            result = await mcp.call_tool(block.name, block.input)
            text = "\n".join(c.text for c in result.content if c.type == "text")
            results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                "content": text or "(no output)",
                "is_error": bool(result.is_error),
            })
        messages.append({"role": "user", "content": results})


async def main():
    claude = AsyncAnthropic()
    async with MCPClient(command="uv", args=["run", "mcp_server.py"]) as mcp:
        tools = to_anthropic_tools(await mcp.list_tools())
        print(f"Connected. Tools: {', '.join(t['name'] for t in tools)}")
        doc_ids = await mcp.read_resource("docs://documents")
        prompts = await mcp.list_prompts()
        print(f"Prompts: {', '.join('/' + p.name for p in prompts)}")
        print("Ask about the docs. Type @ to pick a document, / for a prompt (Ctrl-D or 'exit' to quit).")

        # Piped input (scripted tests) has no terminal, so fall back to input()
        session = (
            PromptSession(
                completer=ChatCompleter(doc_ids, prompts),
                complete_while_typing=True,
                key_bindings=make_key_bindings(),
            )
            if sys.stdin.isatty() else None
        )
        if session:
            session.default_buffer.on_text_changed += reopen_menu_after_prompt
        messages: list = []
        while True:
            try:
                if session:
                    query = (await session.prompt_async("\n> ")).strip()
                else:
                    query = input("\n> ").strip()
            except (EOFError, KeyboardInterrupt):
                break
            if query in ("exit", "quit"):
                break
            if not query:
                continue
            if query.startswith("/"):
                prompt_messages = await run_prompt_command(mcp, query, prompts)
                if not prompt_messages:
                    continue
                messages.extend(prompt_messages)
            else:
                prompt = await add_mentioned_docs(mcp, query)
                messages.append({"role": "user", "content": prompt})
            await run_turn(claude, mcp, tools, messages)


if __name__ == "__main__":
    asyncio.run(main())
