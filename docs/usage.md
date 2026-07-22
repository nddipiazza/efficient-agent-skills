---
title: Usage guide
nav_order: 3
---

# Usage guide
{: .no_toc }

How an agent (and the human directing it) should actually use each tier of the
policy, with real command examples.
{: .fs-6 .fw-300 }

1. TOC
{:toc}

---

## The rule of thumb

Before reading anything raw, ask: **"is there a tool that already answers just
the question I have, without me reading the whole thing?"** The four tiers
below are that question, in priority order.

## Tier 1 — AST / structural tools

**Use when:** you need to answer a *structural* question about code — find
usages, find callers, list an API surface, check an inheritance chain, find
dead code, rename a symbol.

**Don't:** grep for a method name and read every matching file to figure out
which matches are real calls.

```bash
# "Who calls MpegStream.calculateFrameLength anywhere in this codebase?"
# via the ast-skills MCP server / skill catalog, not grep + manual reading
```
{: .highlight }

If your environment's AST tool isn't the vendored `ast-skills/mcp-server`
(e.g. Copilot CLI's built-in `ast-skills` MCP tool, an LSP, `jscodeshift`,
`libcst`, `goast`) — that's fine, **use whichever is available**. Just
self-report it so the journal stays accurate:

```bash
log-ast --skill find-method-callers \
        --target "org.apache.tika.parser.mp3.MpegStream calculateFrameLength(..)" \
        --result "1 call site found" --matched true \
        --language java --tag TIKA-4791 --est-bytes-saved 12000
```

See [`AGENTS.md` §1](https://github.com/nddipiazza/efficient-agent-skills/blob/master/AGENTS.md#1-ast--structural-code-tools-first)
and the [ast-skills catalog](https://github.com/nddipiazza/efficient-agent-skills/tree/master/ast-skills)
for the full list of skills per language.

## Tier 2 — Event-driven wake-up

**Use when:** you need to know *when something happens* — a build finishes, a
server becomes ready, a file appears, a deployment completes.

**Don't:** poll a status endpoint in a loop, or tail a process's stdout
character-by-character into context "just in case something interesting shows
up."

```bash
# Block until a file exists (or is modified/deleted), then return immediately —
# no streaming, no polling loop visible to the agent.
watch-file-event --path ./target/build-complete.marker --event create

# Block until a log line matches a pattern; print only the matching line(s).
wait-for-log --file ./server.log --pattern 'Started .* in [0-9.]+ seconds'
```

## Tier 3 — Deterministic parsers, small output contracts

**Use when:** you have raw output (a log, a JSON blob, a diff, a command's
stdout/stderr) and need a specific fact out of it — a pass/fail, a count, one
field's value, which files changed.

**Don't:** paste the whole log/JSON/diff into context to eyeball it.

```bash
# Run a command; print only exit status + a short tail on failure — not the
# full build/test output on success.
run-quiet -- mvn -q test

# Pull one field out of a JSON response without dumping the whole payload.
json-peek --file response.json --field '.data.items[0].id'

# See which files changed and by how much before deciding which ones to open.
diff-stat-first
```

## Tier 4 — Raw text into context (last resort, always logged)

**Use when:** tiers 1–3 genuinely don't answer the question — e.g. a novel
log format with no parser yet, or a one-off need to eyeball an undocumented
JSON schema.

**Never do this silently.** Call `log-fallback` first, explaining what you're
about to read and why nothing cheaper worked:

```bash
log-fallback --source "build.log" \
             --reason "novel log format; no existing parser understands it" \
             --attempted "run-quiet,wait-for-log" --est-bytes 4200
```

Run `fallback-report` periodically — it flags any `reason` that recurs 3+
times, which is a sign a new parser (tier 3) or skill (tier 1) is overdue:

```bash
fallback-report
```

## Auditing your always-on context for bloat

The four tiers above govern what an agent reads *during* a task. Separately,
audit what it carries into *every* task — an `AGENTS.md`/`CLAUDE.md`-style
instructions file, stored memory, a `README.md` it's told to always load.
Every token there is paid on every single turn, so it deserves its own audit,
not just a one-time read-through when you wrote it.

```bash
# One file
context-audit --file AGENTS.md

# Several always-on files at once, to also catch duplication between them
context-audit --file AGENTS.md --file ~/.copilot/memory.md --file README.md
```

It splits each file into markdown sections and reports, per section, an
estimated token count and a **gzip compression ratio** as a redundancy
signal — dense, unique prose typically compresses to ~0.35–0.45 of its
original size; a section compressing much smaller than that is unusually
repetitive and gets flagged `BLOAT`:

```
=== AGENTS.md ===
file total: 7315 bytes (~1828 tokens), compressed 3441 bytes, ratio 0.47

  ~356    tok  ratio 0.59   ## Sessions and the activity journal          -
  ~342    tok  ratio 0.58   ## 1. AST / structural code tools first       -
  ...
```

With more than one `--file`, it also reports exact lines duplicated across
files — guidance copy-pasted into two different always-on documents, which
per-file compression alone can't see:

```
=== cross-file duplicate lines (candidates for consolidation) ===
  x2   Always run the full test suite before opening a pull request against main.
      seen in: AGENTS.md, /home/you/.copilot/memory.md
```

This is a mechanical redundancy signal, not a relevance or correctness
check — it tells you a section is repetitive, not that it's wrong. Use it to
decide what deserves a closer look, not as the final word.

See [Auditing agent sessions](./audit-agent-sessions.html) for the equivalent
tool that looks at an actual recorded session transcript (Claude Code,
Copilot CLI, Codex CLI) instead of a static context file.

## Sessions: tying it all together (this repo's own journal)

Start a named session before a task so every tier above journals into one
place instead of scattering into `adhoc-*`:

```bash
session-init tika-4791
```

```
~/.efficient-skills/tika-4791/
├── session.json
├── ast.jsonl       # tier 1 calls
├── tools.jsonl      # tier 2–3 calls
└── fallback.jsonl   # tier 4 calls, each with a reason
```

Check counts from the command line at any time:

```bash
session-current --stats
```

Or watch it live, tab by tab, in [the monitor](./monitor.html).
