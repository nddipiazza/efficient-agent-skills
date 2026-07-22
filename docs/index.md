---
layout: home
title: Home
nav_order: 1
description: "efficient-agent-skills: a token-frugal agent policy and toolkit."
permalink: /
---

# efficient-agent-skills
{: .fs-9 }

A policy + toolkit that makes **gobbling raw text into an LLM's context window the
last resort**, not the default, for coding agents (Claude, Copilot, or anything else
that can shell out).
{: .fs-6 .fw-300 }

[Get started](./quickstart.html){: .btn .btn-primary .fs-5 .mb-4 .mb-md-0 .mr-2 }
[View it on GitHub](https://github.com/nddipiazza/efficient-agent-skills){: .btn .fs-5 .mb-4 .mb-md-0 }

---

## Why this exists

Every token an LLM reads costs money and attention. Most of what agents "read"
today — source code structure, build logs, server stdout, JSON API responses,
`git diff` output — is mechanically parseable. An agent should only pay the
token cost for the small, decision-relevant *result*, never for the raw stream.

This repo gives an agent a concrete, ordered preference for how to get
information, plus the tools to act on it, plus a way to **see** it working:

| Tier | What it is | Where |
|---|---|---|
| 1 | AST / structural code tools | [`ast-skills/`](https://github.com/nddipiazza/efficient-agent-skills/tree/master/ast-skills) (vendored) |
| 2 | Event-driven wake-up (block on the thing happening) | `bin/watch-file-event`, `bin/wait-for-log` |
| 3 | Deterministic parsers with small output contracts | `bin/json-peek`, `bin/diff-stat-first`, `bin/run-quiet` |
| 4 | Raw text into context — last resort, always logged | `bin/log-fallback` |

Every one of those journals what happened into
`~/.efficient-skills/<session>/*.jsonl`, and the **monitor** (an Electron GUI in
[`gui/`](https://github.com/nddipiazza/efficient-agent-skills/tree/master/gui))
tails those files live so a human can watch, in real time, whether the agent
is actually behaving efficiently or quietly reverting to brute-force reads.

## Where to go next

- **[Quickstart](./quickstart.html)** — install the toolkit and point an agent at it.
- **[Usage guide](./usage.html)** — how an agent (and the human directing it) should
  actually use each tier, with real command examples.
- **[Auditing agent sessions](./audit-agent-sessions.html)** — rate a real Claude
  Code / Copilot CLI / Codex CLI session transcript for bloat and find exactly
  which tool/role/event caused it.
- **[Using the monitor](./monitor.html)** — how to run the GUI, read each tab, and
  use it to catch an agent that's cheating on the policy.
- **[Philosophy](./philosophy.html)** — the full rationale behind the tier ordering.
- **[AGENTS.md](https://github.com/nddipiazza/efficient-agent-skills/blob/master/AGENTS.md)**
  — the actual machine-readable instructions file to drop into an agent's context.
