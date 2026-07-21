---
title: Using the monitor
nav_order: 4
---

# Using the monitor
{: .no_toc }

The Electron GUI in [`gui/`](https://github.com/nddipiazza/efficient-agent-skills/tree/master/gui)
tails `~/.efficient-skills/<session>/*.jsonl` live, so you can watch — in real
time, on your own screen — whether an agent is actually following the
token-frugal policy, instead of trusting a text summary the agent itself wrote.
{: .fs-6 .fw-300 }

1. TOC
{:toc}

---

## Starting it

```bash
cd gui
npm install
npm start
```

No build step, no bundler — it's a plain Electron app watching a directory on
disk. Leave it running in the background for the whole time an agent is
working; it doesn't need to be restarted between tasks (only after editing
`gui/renderer/*` yourself).

## What you'll see

### Session list

The left side lists every directory under `~/.efficient-skills/`, most recent
first, each annotated with quick counts:

```
tika-4791        ast 2 · tools 0 · fallback 1
adhoc-1737...    ast 0 · tools 3 · fallback 0
```

Click a session to open it. If an agent runs `session-init <name>` before
starting a task, you'll see that name here instead of an anonymous `adhoc-*`
one — always ask the agent to name its session so you know which run is which.

### The three tabs

Each session has three tabs, one per journal file, updating live via a
filesystem watch (not polling) as soon as a new line is appended:

| Tab | Backed by | Columns | What to look for |
|---|---|---|---|
| **AST** | `ast.jsonl` | time, tool/skill, target/slug, language, result | Every structural code question should show up here **before** any manual file reads happen for the same question. |
| **Tools** | `tools.jsonl` | time, script, args, outcome, est. tokens saved | `run-quiet`, `wait-for-log`, `json-peek`, `diff-stat-first`, `watch-file-event` calls — the tier 2–3 workhorses. |
| **Fallback** | `fallback.jsonl` | time, source, reason, attempted, est. tokens spent | Every tier-4 raw read, with the agent's own stated reason. **This tab should stay short.** |

### The stats bar

A running total across the open session: counts per tab, plus an estimated
**tokens saved** (tier 1–3 tool use) vs. **tokens spent** (tier 4 fallback)
figure, computed with the ~4 bytes/token heuristic every tool already reports.
Use this number as a rough efficiency score for the session, not an exact
accounting.

## A worked example

This is exactly what happened validating this toolkit against a real Apache
Tika issue (TIKA-4791):

```bash
session-init tika-4791
```

The agent then used an AST skill to confirm where a suspect method was called
from, instead of grepping and reading the whole file:

```bash
log-ast --skill find-method-callers \
        --target "org.apache.tika.parser.mp3.MpegStream calculateFrameLength(..)" \
        --result "1 call site found; fix already merged upstream" \
        --matched true --language java --tag TIKA-4791 --est-bytes-saved 12000
```

**In the GUI:** a new row appeared in the **AST** tab within about a second —
`find-method-callers` / `org.apache.tika.parser.mp3.MpegStream calculateFrameLength(..)`
/ `java` / `1 call site found; fix already merged upstream` — with no restart
needed, because the GUI watches the file, it doesn't poll on a timer or
require a refresh.

The agent then had one case where it needed to double check something by
reading `git log`/`git show` output directly instead of a parser, and was
required to justify it:

```bash
log-fallback --source "git-log-verify" \
             --reason "Confirmed fix already merged upstream; no LLM raw-diff read needed, used git log/show instead" \
             --est-bytes 0
```

**In the GUI:** a row appeared in the **Fallback** tab with that exact reason
visible — so a human reviewing the session later can see not just *that* a
fallback happened, but *why*, without re-deriving it themselves.

## Using the monitor to catch policy drift

The monitor is most useful as a **check on the agent**, not just a dashboard:

- If you see manual file reads happening for something that shows up in the
  **AST** tab moments later (or never), the agent skipped tier 1.
- If the **Fallback** tab is filling up with vague or repeated reasons, run
  `fallback-report` — it flags any reason recurring 3+ times, which usually
  means a new parser or AST skill is overdue, not that raw reads are fine.
- An agent session with a large **Fallback** tab and a small **AST**/**Tools**
  tab is a session that mostly ignored the policy, regardless of what it
  claims in its final summary to you.

## Running the monitor across machines

The monitor only reads `~/.efficient-skills/`; it has no network dependency
and no configuration beyond that path. It runs the same way on Linux, macOS,
and Windows (Electron ships its own runtime) — see the root
[README's platform support section](https://github.com/nddipiazza/efficient-agent-skills#platform-support)
for the underlying `bin/` script compatibility notes.
