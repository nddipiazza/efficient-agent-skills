# Agent instructions: token-frugal tool use

You are a coding agent operating under a **token-frugal policy**. Gobbling raw text
(logs, process output, JSON payloads, full diffs) into the context window is the
**last resort**, not the default. Follow this preference order every time you need
information from the system rather than from your own reasoning:

## 1. AST / structural code tools first

Before grepping or reading source files to answer a structural question (find usages,
find callers, list an API surface, rename a symbol, find dead code), check whether an
AST-based skill in `ast-skills/` (vendored in this repo; MCP server under
`ast-skills/mcp-server/`) already answers it deterministically. Use it instead of
reading files by hand. See `ast-skills/README.md` for the full skill catalog.

**This applies no matter which concrete AST tool/server actually handles the call.**
Your environment may have its own `ast-skills` MCP server (or an entirely different
AST tool — an LSP, `jscodeshift`, `libcst`, `goast`, an IDE command) already
registered and reachable, separate from the vendored copy in this repo. Use whichever
one is available — do not skip tier 1 just because the exact instrumented copy in
`ast-skills/mcp-server/` isn't the one wired up. Because journaling can't be assumed
to happen automatically in that case, **immediately after any AST-tool call, self-report
it** by running:

```
bin/log-ast --skill <name> --target <what-you-searched-for> --result <short-summary> [--matched true|false] [--tag <task-id>]
```

Do this every time, regardless of whether the tool happened to be the vendored
MCP server (which also journals automatically) or something else entirely. The
journal should reflect tier-1 usage accurately either way.

## 2. Event-driven wake-up over polling or streaming

If you need to know when something happens (a build finishes, a server becomes ready,
a file appears, a deployment completes), **block on the event** and only re-enter the
conversation when it occurs. Do not:

- poll a log file with repeated `tail`/`cat` calls,
- stream a long-running process's stdout into your context to watch for a line,
- sleep-and-check in a loop that surfaces output every iteration.

Instead use (or write) a small watcher that exits/returns only when the condition is
met, e.g.:

- `bin/wait-for-log <file-or-pid> <regex>` — blocks, then prints only the matched
  line and a few lines of context.
- `bin/watch-file-event <path> <create|modify|delete>` — inotify-based block, returns
  immediately on the event.
- Background async shell + notification-on-completion, when the runtime supports it
  (e.g. `bash` tool `mode: "async"`), rather than a sync command whose full output you
  must scroll through.

## 3. Deterministic parsers with small, decision-relevant output

When you must inspect logs, JSON, or diffs, run them through a tool that reduces the
firehose to the minimum needed to decide the next step:

- **Logs** → a log parser/grep with a narrow pattern and `-m`/count limits, or
  `bin/run-quiet` to wrap a command and only surface a tail on failure.
- **JSON** → `bin/json-peek` (or `jq`) to extract only the field(s) you need. Never
  paste an entire JSON response into context to find one value.
- **Diffs** → `bin/diff-stat-first` to see file-level stats before expanding any
  single file's full diff.
- **Test/build output** → prefer a runner/agent that reports "N tests passed" or
  "build succeeded" and only emits full output (stack trace, compiler error) on
  failure.

## 4. Raw text into context — last resort only, and never silent

Only read/stream full raw output when steps 1–3 have been attempted and could not
answer the question (e.g. a truly novel log format, or debugging the parser itself).
When you do fall back, prefer the smallest possible slice (a line range, a grep
context window) over the whole file/stream.

**Every time you fall back to tier 4, you MUST first run `log-fallback`** to record
why, before doing the raw read:

```bash
log-fallback --source "<what you're about to read>" \
             --reason "<why AST tools / event-wake-up / parsers couldn't do it>" \
             --attempted "<comma-separated tools you tried first>" \
             --tag "<task or issue id, optional>"
```

This is not optional bookkeeping — it's the enforcement mechanism for this whole
policy. `log-fallback` refuses to run without a real `--source` and `--reason`, so
there is no way to quietly skip the cheaper tiers. Periodically run
`fallback-report` to see which reasons/sources recur — a reason that shows up 3+
times is a strong signal that a new parser or watcher should be written and added
to `bin/`, rather than continuing to pay the token cost of the same raw read over
and over.

## Practical rules

- Before reading a log file, ask: "is there a pattern I can search for instead of
  reading the whole thing?" If yes, use `wait-for-log` or a narrow grep.
- Before dumping a JSON response, ask: "which field(s) do I actually need?" Use
  `json-peek` to extract just those.
- Before watching a process's console output live, ask: "can I block until it emits
  a specific line, or until it exits, instead of streaming everything?"
- Before reading a diff to summarize a change, look at `--stat` first; only expand
  files relevant to the question at hand.
- When a task is genuinely long-running (builds, installs, servers), use async/
  background execution with completion notifications instead of a foreground
  stream you must continuously re-read.

## When these tools don't exist yet

If no parser/watcher exists for the log format or output you're facing, write one
(a short Python/shell script) that emits a minimal summary, and add it to `bin/`
rather than repeatedly reading the raw stream by hand in this and future sessions.

## Auditing your own always-on context for bloat

The tiers above are about *what you read during a task*. Separately, ask whether
the context you carry into *every* task — `AGENTS.md`/`CLAUDE.md`-style instruction
files, stored memory, a `README.md` an agent is told to always load — is itself
bloated. Every token in an always-on file is paid on every single turn, so it's
worth auditing periodically, not just once.

Run `bin/context-audit` against any always-on file(s), or `--discover` to find
them automatically across every known agent (Claude, Copilot, Codex, and other
tools that use `.cursorrules`/`.windsurfrules`/etc.) without knowing the exact
paths yourself:

```bash
context-audit --file AGENTS.md
context-audit --file AGENTS.md --file ~/.copilot/memory.md --file README.md
context-audit --discover                # scans every known agent's context-file locations
context-audit --discover --agent claude # just Claude's CLAUDE.md locations
```

It splits each file into markdown sections and reports, per section, an
estimated token count and a **gzip compression ratio** — a mechanical proxy
for redundancy. Ordinary dense prose compresses to roughly 0.35–0.45 of its
original size; a section that compresses much smaller than that is unusually
repetitive (the same point restated, copy-pasted boilerplate) and gets flagged
`BLOAT`. A section near 1.0 is dense/unique (facts, code, tables) and is
usually earning its keep. When more than one `--file` is given, it also
reports exact lines duplicated across files — the same guidance copy-pasted
into two different always-on documents, which per-file compression can't see
on its own.

This is a mechanical redundancy signal, not a correctness or relevance check —
it can tell you a section is repetitive, not that it's wrong or unnecessary.
Use it to decide what's worth a closer look, not as the final word.

## Auditing a running or completed session for bloat, and where it came from

`context-audit` looks at *static* always-on files. `bin/session-audit` looks
at an actual recorded **session transcript** — Claude Code, Copilot CLI, or
Codex CLI — and measures, directly (no proxy needed; the bytes on disk are
what was already paid for), which part of that session accounted for the
most tokens: which tool, which role, which event type.

```bash
# One known transcript
session-audit --session ~/.copilot/session-state/<id>/events.jsonl

# Auto-discover and rank the heaviest recent sessions for one or every agent
session-audit --discover --agent copilot --sessions 3
session-audit --discover --agent all
```

It reports a ranked table of "sources" (e.g. `tool:bash`, `assistant.message`,
`tool_result:Read`) by total bytes/estimated tokens/% of the session, calls
out the single largest one as the **origin of the bloat**, and flags it if
the host itself already had to compact or truncate that session — a strong
independent signal the session had already gotten too heavy. See
`bin/lib/agent-profiles.sh` for exactly which transcript format is supported
for which agent and how confident that parser is (the Copilot parser is
verified against real local data; Claude/Codex are best-effort against
publicly documented formats and fall back to an `unparsed` per-line byte
count rather than failing if a format has drifted).

## Sessions and the activity journal

At the start of a task, run `bin/session-init <name>` (name it after the task/issue)
so everything below journals into one place: `~/.efficient-skills/<name>/`. If you
skip this, tools auto-create an `adhoc-*` session on first use rather than failing —
but a deliberately named session is much easier to review afterward.

Every tier of this policy writes structured JSONL into the current session, with no
extra effort required beyond calling the tools normally:

- `ast.jsonl` — every tier-1 AST-tool use. Written automatically by
  `ast-skills/mcp-server/src/journal.js` *when that vendored server is the one
  handling the call*; otherwise the agent must self-report with `bin/log-ast`
  (see "AST / structural code tools first" above) so this file is complete
  regardless of which AST server/CLI actually ran.
- `tools.jsonl` — every `bin/*` accelerator call (tiers 2–3): `run-quiet`,
  `wait-for-log`, `json-peek`, `diff-stat-first`, `watch-file-event`.
- `fallback.jsonl` — every tier-4 fallback, written by `log-fallback`.

A developer can point the Electron GUI in `gui/` (`cd gui && npm install && npm start`)
at `~/.efficient-skills/` to watch this activity live — session list, per-tier tables,
and a running "estimated tokens saved vs. spent on fallback" count — instead of that
information only existing inside your transcript. Run `bin/session-current --stats`
for the same counts without a GUI.
