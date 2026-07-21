# efficient-agent-skills

An agent policy + toolkit for **token-frugal** coding agents.

Companion project to [ast-skills](https://github.com/nddipiazza/ast-skills), which cuts
token use for *code* questions by running deterministic AST queries instead of having
the LLM read/grep whole files. This repo generalizes the same idea to everything else
an agent burns tokens on: logs, process output, JSON payloads, and long-running
processes.

## The core idea

Every token an LLM reads costs money and attention. Most of what agents "read" today —
build logs, server stdout, JSON API responses, `git diff` output — is mechanically
parseable. An agent should only pay the token cost for the small, decision-relevant
result, never for the raw stream.

**Preference order for how an agent should get information** (highest to lowest):

1. **AST / structural tools** — `ast-skills` or equivalent. Ask "who calls this method"
   with a parser, not a grep-and-read.
2. **Event-driven wake-up** — block on a file watcher, webhook, socket, or process exit
   code and only wake the agent when *the thing happened*. Never poll-and-stream.
3. **Deterministic parsers with small output contracts** — log parsers, `jq` queries,
   diff summarizers — tools that consume the firehose and emit a few lines: a
   pass/fail, a count, a matched line, a JSON pointer's value.
4. **Raw text into the context window** — last resort, only when 1–3 have been tried
   and failed to answer the question.

See [`AGENTS.md`](./AGENTS.md) for the machine-readable policy an agent should load,
and [`docs/philosophy.md`](./docs/philosophy.md) for the full rationale.

## What's in here

- **[`AGENTS.md`](./AGENTS.md)** — drop-in instructions file for Claude/Copilot/other
  coding agents. Defines the tool-preference order and hard rules about when raw
  streaming output is allowed.
- **`bin/`** — small, dependency-light scripts implementing rule #2 and #3 above:
  - `run-quiet` — run a command; print only exit status + a short tail on failure.
  - `wait-for-log` — block until a regex matches in a log/process stream, print only
    the matching line(s), never the firehose.
  - `json-peek` — extract one or more fields from a JSON blob/file without dumping it.
  - `diff-stat-first` — show `git diff --stat` first; only expand named files.
  - `watch-file-event` — inotify-based wake-up: block until a file is created/modified/
    deleted, then return immediately.
  - `check-deps` — reports which optional accelerators (`jq`, `inotifywait`, `fswatch`,
    `timeout`) are installed, and confirms everything else falls back gracefully.
- **`examples/`** — before/after transcripts showing token cost of the naive approach
  vs. the tool-assisted approach.

## Installing the toolkit

```bash
git clone https://github.com/nddipiazza/efficient-agent-skills.git
export PATH="$PATH:$(pwd)/efficient-agent-skills/bin"
```

Run `bin/check-deps` to see which optional accelerators (`jq`, `inotifywait`,
`fswatch`, `timeout`/`gtimeout`) are present on your machine.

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

`ast-skills` (https://github.com/nddipiazza/ast-skills) is the code-structure half of
this philosophy — treat this repo as the "everything else" half: logs, processes,
JSON, and diffs. An agent configured with both should almost never need to read a raw
file end-to-end to answer an operational question.
