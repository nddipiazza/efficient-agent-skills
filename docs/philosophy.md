---
title: Philosophy
nav_order: 6
---

# Philosophy: tokens are a scarce, billed resource

Every message an LLM-based agent reads costs money (input tokens) and degrades
attention/accuracy as context grows (the "lost in the middle" effect). Yet a huge
share of what agents read today is not information a human decided to show them — it's
raw machine output the agent could have filtered deterministically first:

- A 5,000-line build log where only the last 10 lines (or one error) matter.
- A JSON API response with 40 fields when the agent needs exactly one.
- A `git diff` across 30 files when the question is "did file X change".
- A server's stdout, streamed continuously, when the agent only needs to know
  "did it start successfully" or "did request Y get logged".

Traditional agent loops treat "read the log", "cat the file", "tail -f and watch" as
free actions. They are not free — they are the single biggest source of wasted spend
and context pollution in real agent workflows.

## The four-tier policy

This repo (and its `AGENTS.md`) codifies a strict preference order, cheapest/most
deterministic first:

1. **AST tools** (`ast-skills`) — structural facts about code (usages, callers, API
   shape) are queryable exactly, with zero ambiguity, by a parser. There is no reason
   to have an LLM read a 2,000-line file to find every call site of a method when a
   parser can list them exactly.

2. **Event-driven wake-up** — most "wait for X" patterns in agent transcripts are
   polling loops that repeatedly dump partial output into context on every check.
   Replace them with a blocking primitive (inotify, `wait -n`, a webhook, a socket)
   that only returns to the agent once the condition is true. The agent "wakes up"
   once, with a one-line answer, instead of re-reading a growing log N times.

3. **Deterministic parsers with narrow, small output contracts** — for logs, JSON,
   and diffs that must be inspected, put a script between the raw stream and the
   agent that emits the minimum viable answer: a matched line, one field's value, a
   file-level stat line, a pass/fail plus a short tail. The full raw output should
   still be persisted (to disk, to a file the agent can grep on demand) — it's simply
   not paid for in tokens unless it turns out to be needed.

4. **Raw text into the LLM context** — the fallback of last resort. Used when the
   above tiers genuinely cannot answer the question (novel format, debugging the
   parser itself, or a one-off exploratory read). Even then, prefer the smallest
   slice: a line range, not a whole file; a `grep -C` window, not the whole log.

## Why this matters beyond cost

- **Accuracy**: a model that reads "BUILD FAILED: NullPointerException at Foo.java:42"
  reasons about the actual failure. A model that reads 5,000 lines of Maven output
  to find that line has more surface area to get distracted or hallucinate on.
- **Latency**: extracting one field with `jq` is milliseconds; having an LLM read and
  summarize a JSON blob is a full model round-trip.
- **Composability**: small parser scripts are testable, versionable, and reusable
  across agents (Claude, Copilot, custom loops) — the policy isn't tied to one LLM
  vendor's context window size.

## Relationship to ast-skills

[`ast-skills/`](../ast-skills) (vendored in this repo from
https://github.com/nddipiazza/ast-skills) is tier 1 of this policy, applied
specifically to source code structure via real AST parsers (OpenRewrite for
Java, jscodeshift for JS, libcst for Python, goast for Go). The rest of
`efficient-agent-skills` (`bin/`) extends the same discipline to everything else
an agent's tool loop touches: logs, processes, JSON, and diffs.
