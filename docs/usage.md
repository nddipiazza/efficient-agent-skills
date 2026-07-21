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

## Sessions: tying it all together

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
