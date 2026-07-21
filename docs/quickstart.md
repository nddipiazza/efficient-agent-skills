---
title: Quickstart
nav_order: 2
---

# Quickstart
{: .no_toc }

1. TOC
{:toc}

## 1. Clone and put `bin/` on your `PATH`

```bash
git clone https://github.com/nddipiazza/efficient-agent-skills.git
export PATH="$PATH:$(pwd)/efficient-agent-skills/bin"
```

## 2. Check what's available on this machine

```bash
check-deps
```

```
jq            ... found
inotifywait   ... found (Linux fast path for watch-file-event)
fswatch       ... not found (macOS fast path; pure-bash fallback will be used)
timeout       ... found
```

Nothing here is required — every script has a pure-bash fallback — but the
report tells you which fast path you get.

## 3. Point your agent at `AGENTS.md`

Add [`AGENTS.md`](https://github.com/nddipiazza/efficient-agent-skills/blob/master/AGENTS.md)
to whatever your agent loads as instructions/context (a system prompt include, a
`CLAUDE.md`/`.github/copilot-instructions.md`-style file, or just paste it at the
top of a session). It tells the agent, in order:

1. Try an AST skill (`ast-skills/`) before grepping/reading source.
2. Block on events (`watch-file-event`, `wait-for-log`) instead of polling or
   streaming raw output.
3. Use a deterministic parser (`json-peek`, `diff-stat-first`, `run-quiet`)
   before reading a raw log/JSON/diff.
4. Only read raw text as a last resort, and only after calling `log-fallback`
   to record *why* the first three didn't work.

## 4. Start a named session before the agent begins work

```bash
session-init my-task-name
```

Everything the agent does from here journals into
`~/.efficient-skills/my-task-name/*.jsonl`. See [Usage](./usage.html) for what
each tier looks like in practice, and [Using the monitor](./monitor.html) to
watch it live in the GUI.

## 5. (Optional) start the monitor

```bash
cd gui
npm install
npm start
```

See [Using the monitor](./monitor.html) for a full walkthrough of the GUI.
