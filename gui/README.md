# efficient-agent-skills GUI

An Electron app that tails and displays the `~/.efficient-skills/<session>/*.jsonl`
journal files written by the `bin/*` toolkit and the vendored `ast-skills` MCP server,
so a developer can *watch* token-saving activity happen locally instead of it only
ever existing inside an agent's transcript.

It only ever reads journal files a local program already wrote to disk — it never
streams raw logs/process output itself. That would defeat the point.

## What it shows

- **Sessions** — every subdirectory of `~/.efficient-skills/` with a `session.json`,
  newest first. Click one to view it; the GUI keeps watching for new entries live.
- **AST skills tab** — every `ast-skills` MCP tool call (`list_skills`, `get_skill`,
  `run_java_recipe`), with slug/language and outcome.
- **Tools tab** — every `bin/*` accelerator invocation (`run-quiet`, `wait-for-log`,
  `json-peek`, `diff-stat-first`, `watch-file-event`) with an estimated token savings
  figure per call.
- **Fallbacks tab** — every tier-4 raw-read fallback logged via `bin/log-fallback`,
  with the reason given and an estimated token cost.
- **Stats bar** — running totals: AST calls, tool calls, fallback count, estimated
  tokens saved vs. estimated tokens spent falling back — the at-a-glance "are we
  actually being token-frugal" number.

## Running it

```bash
cd gui
npm install
npm start
```

The GUI reads `$EFFICIENT_SKILLS_ROOT` (defaults to `~/.efficient-skills`) — set the
same value the agent's shell uses if you've overridden it.

## How sessions get created

Run `bin/session-init [name]` before starting agent work to create a named session
and make it the "current" one (`bin/*` scripts and the MCP server auto-journal into
whatever session `bin/session-current` resolves to; see `bin/lib/journal.sh` for the
resolution order). If no session was ever started, tools auto-create an `adhoc-*`
one on first use so nothing is ever silently dropped.

## Architecture

- `main.js` — Electron main process. Lists sessions, reads/parses `*.jsonl` files,
  and uses `fs.watch` on the session directory to push live updates to the renderer
  over IPC (`session:update`). No polling loop, no dependency beyond Node's `fs`.
- `preload.js` — exposes a narrow `window.efficientSkills` API via `contextBridge`;
  the renderer has no direct Node/fs access (standard Electron security posture).
- `renderer/` — plain HTML/CSS/JS, no framework. This is a small local dev tool; a
  UI framework would be exactly the kind of unnecessary weight this project argues
  against for everything else.
