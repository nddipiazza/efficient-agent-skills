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
- **`examples/`** — before/after transcripts showing token cost of the naive approach
  vs. the tool-assisted approach.

## Installing the toolkit

```bash
git clone https://github.com/nddipiazza/efficient-agent-skills.git
export PATH="$PATH:$(pwd)/efficient-agent-skills/bin"
```

Each script is POSIX shell or Python 3 with no external dependencies beyond `jq`
(for `json-peek`) and `inotify-tools` (for `watch-file-event`), both optional —
scripts degrade gracefully with a clear error telling the agent what to install.

## Relationship to ast-skills

`ast-skills` (https://github.com/nddipiazza/ast-skills) is the code-structure half of
this philosophy — treat this repo as the "everything else" half: logs, processes,
JSON, and diffs. An agent configured with both should almost never need to read a raw
file end-to-end to answer an operational question.
