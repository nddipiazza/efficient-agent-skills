---
title: Auditing agent sessions
nav_order: 5
---

# Auditing agent sessions
{: .no_toc }

`context-audit` looks at static always-on files. `session-audit` looks at an
actual recorded **session transcript** and rates it for bloat directly —
which tool, which role, which event type is responsible — using the bytes
already on disk as ground truth, no compression heuristic needed.
{: .fs-6 .fw-300 }

1. TOC
{:toc}

---

## Supported agents

| Agent | Transcript location | Confidence |
|---|---|---|
| **Copilot CLI** | `~/.copilot/session-state/<id>/events.jsonl` | Verified against real local sessions |
| **Claude Code** | `~/.claude/projects/<project>/<session>.jsonl` | Best-effort, publicly documented format |
| **Codex CLI** | `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` | Best-effort, publicly documented format |

The Copilot parser was built and tested directly against real transcripts.
The Claude and Codex parsers are based on publicly documented/reverse-engineered
formats and were validated against synthetic fixtures matching those docs, not
a real local install — if a field has drifted in your version, `session-audit`
falls back to a per-line byte count labeled `unparsed` rather than failing, so
you still get *something* actionable. See
[`bin/lib/agent-profiles.sh`](https://github.com/nddipiazza/efficient-agent-skills/blob/master/bin/lib/agent-profiles.sh)
for the exact globs and provenance notes.

## Auditing one known transcript

```bash
session-audit --session ~/.copilot/session-state/<id>/events.jsonl
```

```
=== .../events.jsonl (agent: copilot) ===
file: 16632232 bytes, 5600 lines | attributed events: 4527, 12518633 bytes (~3129658 tokens)

  session.binary_asset                       38 calls   8160921 bytes (~2040230 tok)   65.2% of session
  system.message                             35 calls   1521098 bytes (~380274 tok)   12.2% of session
  tool:bash                                 783 calls   1355077 bytes (~338769 tok)   10.8% of session
  tool:view                                 114 calls    557939 bytes (~139484 tok)    4.5% of session
  assistant.turn_start                     1101 calls    266408 bytes (~ 66602 tok)    2.1% of session

  note: this session already triggered host-side compaction/truncation:
          7 SIGNAL:session.compaction_complete
          7 SIGNAL:session.compaction_start
          2 SIGNAL:session.truncation

  origin of bloat: 'session.binary_asset' accounts for the largest share (65.2% of attributed bytes).
```

That's a real result from auditing this toolkit's own development session: the
single biggest bloat contributor wasn't tool output at all, it was
**screenshots/images attached mid-conversation** — 65% of the session — with
`session.compaction_*`/`session.truncation` events confirming the host itself
had already had to intervene multiple times. Neither of those facts is
obvious from skimming a transcript by eye; the ranked byte breakdown makes it
immediate.

`--agent auto` (the default) sniffs the first line of the file to guess which
of the three formats it's looking at, so you usually don't need to specify it.

## Discovering and ranking sessions automatically

You don't need to already know a session's path. `--discover` finds every
transcript matching a known agent's convention, ranks them by file size, and
audits the heaviest ones:

```bash
# Heaviest 3 Copilot CLI sessions on this machine
session-audit --discover --agent copilot --sessions 3

# Heaviest sessions across every agent this machine has
session-audit --discover --agent all
```

Each run ends with a leaderboard across every session it audited:

```
=== leaderboard (heaviest sessions audited) ===
  copilot  12518633 bytes (~3129658 tok)  top offender: session.binary_asset           /home/you/.copilot/session-state/<id-1>/events.jsonl
  copilot   3833492 bytes (~958373 tok)  top offender: tool:bash                      /home/you/.copilot/session-state/<id-2>/events.jsonl
  copilot   3487115 bytes (~871778 tok)  top offender: tool:view                      /home/you/.copilot/session-state/<id-3>/events.jsonl
```

If an agent has no session files on this machine (e.g. you don't use Claude
Code here), `--discover` reports that plainly and exits cleanly — it never
errors out just because one agent among several isn't installed.

## Reading the result

- **The ranked table** is sorted heaviest-first by estimated tokens, with a %
  of the whole session, so you immediately see which single source dominates
  rather than having to add anything up yourself.
- **"origin of bloat"** is always the single largest row — the one thing
  worth investigating first if this session felt sluggish or expensive.
- **The compaction/truncation note** (Copilot only, so far) is the agent
  host's *own* admission that a session got too big — treat any session that
  shows this as a session that needed intervention it never should have
  needed, and go look at what its top offender was.
- A large `tool:*` offender usually means a specific tool call's output
  should be filtered through one of this toolkit's tier-2/3 accelerators
  (`json-peek`, `diff-stat-first`, `run-quiet`) instead of being returned raw
  — see the [usage guide](./usage.html).
- A large `assistant.message`/`assistant.text`/`assistant.response` offender
  usually means responses are too verbose for the task, independent of tool
  use — a prompting/instructions fix, not a tooling one.
- A large `session.binary_asset` (images/screenshots) offender is often
  unavoidable for genuinely visual tasks, but worth knowing about — it's easy
  to assume text is the expensive part and be wrong.

## Journaling

Every `session-audit` run appends a summary (agent, transcript path, total
bytes/tokens, top offender) to the current
[`~/.efficient-skills/<session>/tools.jsonl`](./usage.html#sessions-tying-it-all-together-this-repos-own-journal),
same as the other `bin/*` accelerators, so it also shows up in
[the monitor](./monitor.html)'s Tools tab.
