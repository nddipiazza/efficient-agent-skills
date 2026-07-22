# efficient-agent-skills

📖 **[Full documentation](https://nddipiazza.github.io/efficient-agent-skills/)** —
quickstart, usage guide (with real command examples per tier), and a walkthrough
of the monitor GUI.

An agent policy + toolkit for **token-frugal** coding agents — now a single,
self-contained repo. It includes:

- **`ast-skills/`** — a vendored copy of [ast-skills](https://github.com/nddipiazza/ast-skills):
  AST-based skills (Java/OpenRewrite, JavaScript/jscodeshift, Python/LibCST, Go/goast) that
  answer structural code questions ("who calls this method", "find every usage") with a real
  parser instead of an LLM grepping and reading source.
- **`bin/`** — log/JSON/process/event tooling that generalizes the same idea to everything
  else an agent burns tokens on: logs, process output, JSON payloads, diffs, and waiting on
  long-running processes.

They're kept in one repo rather than split across two so an agent only needs to point at a
single checkout to get both halves of the policy.

## The core idea

Every token an LLM reads costs money and attention. Most of what agents "read" today —
source code structure, build logs, server stdout, JSON API responses, `git diff` output —
is mechanically parseable. An agent should only pay the token cost for the small,
decision-relevant result, never for the raw stream.

**Preference order for how an agent should get information** (highest to lowest):

1. **AST / structural tools** — `ast-skills/` (vendored here). Ask "who calls this method"
   with a parser, not a grep-and-read.
2. **Event-driven wake-up** — block on a file watcher, webhook, socket, or process exit
   code and only wake the agent when *the thing happened*. Never poll-and-stream.
3. **Deterministic parsers with small output contracts** — log parsers, `jq` queries,
   diff summarizers — tools that consume the firehose and emit a few lines: a
   pass/fail, a count, a matched line, a JSON pointer's value.
4. **Raw text into the context window** — last resort, only when 1–3 have been tried
   and failed to answer the question, and only after logging why via `bin/log-fallback`.

See [`AGENTS.md`](./AGENTS.md) for the machine-readable policy an agent should load,
and [`docs/philosophy.md`](./docs/philosophy.md) for the full rationale.

## How should people actually use this?

1. **Point your agent's instructions/system-prompt include at [`AGENTS.md`](./AGENTS.md)**
   so it loads the tier ordering and the hard rule that raw reads must be logged.
2. **Run `bin/session-init <task-name>`** before starting a task, so everything the
   agent does journals into one place: `~/.efficient-skills/<task-name>/`.
3. **Start the monitor (`cd gui && npm install && npm start`)** and leave it running
   while the agent works, so you can watch — live — whether it's actually using AST
   tools/parsers/event-waits or quietly falling back to raw reads.
4. **Periodically run `bin/fallback-report`** (or check the Fallback tab in the GUI)
   to see if a fallback reason is recurring — that's a signal a new parser or AST
   skill is overdue, not that raw reads are acceptable.

See the **[full usage guide](https://nddipiazza.github.io/efficient-agent-skills/usage.html)**
for a worked example of every tier, and the
**[monitor walkthrough](https://nddipiazza.github.io/efficient-agent-skills/monitor.html)**
for how to read each tab of the GUI, including a real example from validating this
toolkit against an Apache Tika issue.

## What's in here

- **[`AGENTS.md`](./AGENTS.md)** — drop-in instructions file for Claude/Copilot/other
  coding agents. Defines the tool-preference order and hard rules about when raw
  streaming output is allowed.
- **`ast-skills/`** — vendored copy of the `ast-skills` project (tier 1). See
  [`ast-skills/README.md`](./ast-skills/README.md) for its own structure (skills are
  organized per-language under `<language>/<toolchain>/skills/<slug>/SKILL.md`) and
  [Keeping ast-skills in sync](#keeping-ast-skills-in-sync) below for how updates flow in.
- **`bin/`** — small, dependency-light scripts implementing tiers 2–4 above:
  - `run-quiet` — run a command; print only exit status + a short tail on failure.
  - `wait-for-log` — block until a regex matches in a log/process stream, print only
    the matching line(s), never the firehose.
  - `json-peek` — extract one or more fields from a JSON blob/file without dumping it.
  - `diff-stat-first` — show `git diff --stat` first; only expand named files.
  - `watch-file-event` — inotify/fswatch-based wake-up: block until a file is
    created/modified/deleted, then return immediately.
  - `check-deps` — reports which optional accelerators (`jq`, `inotifywait`, `fswatch`,
    `timeout`) are installed, and confirms everything else falls back gracefully.
  - `log-fallback` — mandatory accountability hook: records *why* a tier-4 raw read was
    necessary, so the fallback path is never silent.
  - `fallback-report` — deterministic summary of the fallback registry (top reasons/
    sources), used to spot patterns worth turning into a new parser or skill.
  - `log-ast` — self-reporting hook for tier-1 AST-tool use, for when the AST tool
    that actually answered the question wasn't the vendored `ast-skills/mcp-server`
    (a different pre-registered MCP server, an LSP, `jscodeshift`, `libcst`, `goast`,
    etc.) so `ast.jsonl` stays accurate regardless of which one ran.
  - `context-audit` — audits an always-on context file (`AGENTS.md`, a memory file,
    a `copilot-instructions.md`) for bloat: reports per-section token weight and a
    gzip compression ratio as a redundancy signal, flags unusually repetitive
    sections, and finds exact lines duplicated across multiple files. `--discover`
    finds known context files across Claude/Copilot/Codex/other tools automatically.
  - `session-audit` — audits an actual Claude Code / Copilot CLI / Codex CLI session
    transcript for bloat, ranking which tool/role/event type accounted for the most
    bytes (ground truth from the transcript, not a proxy) and flagging the single
    biggest contributor as the origin of the bloat. `--discover` finds and ranks the
    heaviest recent sessions per agent automatically.
  - `lib/agent-profiles.sh` — shared registry of where each known agent (Claude,
    Copilot, Codex, and others) keeps its context files and session transcripts,
    used by `context-audit --discover` and `session-audit --discover`.
  - `session-init` — start (or switch to) a named session directory under
    `~/.efficient-skills/` so all of the above journal into one place.
  - `session-current` — print (or `--stats` on) the currently active session.
  - `lib/journal.sh` — shared helper the scripts above source to resolve the
    current session and append journal entries; not meant to be run directly.
- **`examples/`** — before/after transcripts showing token cost of the naive approach
  vs. the tool-assisted approach.
- **`gui/`** — an Electron app that tails `~/.efficient-skills/<session>/*.jsonl` and
  displays AST calls, tool calls, and fallbacks live, with a running "tokens saved vs.
  spent" count. See [`gui/README.md`](./gui/README.md).

## Sessions: where the activity trail lives

Every `bin/*` script and every `ast-skills` MCP tool call journals what it did to
`~/.efficient-skills/<session>/*.jsonl` (`ast.jsonl`, `tools.jsonl`, `fallback.jsonl`).
Run `bin/session-init <name>` at the start of a task to name the session, or just
start using the tools — an `adhoc-*` session is created automatically so nothing is
ever silently dropped. `bin/session-current --stats` prints counts without a GUI;
`gui/` gives a live visual view. See [`AGENTS.md`](./AGENTS.md#sessions-and-the-activity-journal)
for the full convention.

## Installing the toolkit

```bash
git clone https://github.com/nddipiazza/efficient-agent-skills.git
export PATH="$PATH:$(pwd)/efficient-agent-skills/bin"
```

Run `bin/check-deps` to see which optional accelerators (`jq`, `inotifywait`,
`fswatch`, `timeout`/`gtimeout`) are present on your machine. See
[`ast-skills/README.md`](./ast-skills/README.md) for that toolchain's own setup
(per-language dependencies for OpenRewrite/jscodeshift/LibCST/goast, and the MCP
server under `ast-skills/mcp-server/`).

### Platform support

All `bin/` scripts are bash and run unmodified on:

- **Linux** — native, no extra install required for the core scripts. Install
  `inotify-tools` for the fastest `watch-file-event` backend.
- **macOS** — native `bash`/`grep`/`stat` are used with portable flags (the
  scripts try GNU syntax, then BSD/macOS syntax). Install `fswatch` (via
  Homebrew) for the fastest `watch-file-event` backend, and `coreutils` if you
  want GNU `timeout` (`gtimeout`) available; neither is required.
- **Windows** — run under **Git Bash** (ships with Git for Windows) or **WSL**.
  There is no native `cmd.exe`/PowerShell port; these are POSIX shell scripts.
  Every script has a pure-bash fallback path (byte-offset log polling, mtime/
  existence polling for file events) that needs no `inotifywait`, `fswatch`, or
  `timeout` binary at all, so the toolkit works out of the box in Git Bash even
  without any optional dependency installed.

None of the scripts require Python, so there's no interpreter-version drift to
worry about across platforms. `json-peek` is the only script with a hard
dependency (`jq`); all others degrade to a slower-but-correct pure-bash path
rather than failing outright when an optional tool is missing.

## Relationship to ast-skills

`ast-skills/` in this repo is a **vendored copy** of
[nddipiazza/ast-skills](https://github.com/nddipiazza/ast-skills) — the code-structure
half of this policy (tier 1). It was folded directly into this repo instead of kept as
a separate dependency so a single checkout gives an agent both halves: structural code
queries (`ast-skills/`) and everything else — logs, processes, JSON, diffs (`bin/`) —
without needing to configure two separate tool sources.

### Keeping ast-skills in sync

`ast-skills/` is a plain vendored directory (not a git submodule), so it can be edited
in place here if a fix is needed for this project specifically. To pull in upstream
changes from the standalone `ast-skills` repo:

```bash
git clone --depth 1 https://github.com/nddipiazza/ast-skills.git /tmp/ast-skills-upstream
rsync -a --delete --exclude='.git' /tmp/ast-skills-upstream/ ./ast-skills/
git add ast-skills/
git commit -m "Sync ast-skills vendor copy from upstream"
```

Conversely, if a fix made here should also land upstream, port it back to the
`ast-skills` repo directly and re-sync.
