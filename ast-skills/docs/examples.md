---
title: Examples
nav_order: 4
description: "Empirical token-usage results from real Apache Tika JIRAs."
---

# Examples: real-world token cost on Apache Tika JIRAs

To ground the motivation for this project in real numbers (not just theory), three live,
previously-unfixed [Apache Tika](https://github.com/apache/tika) JIRAs were worked end-to-end —
investigation, root-cause diagnosis, implementation, regression test, full test-suite
verification, commit, and push to a branch with passing CI — inside a single agent session, with
token usage measured before and after each ticket via the session's own usage telemetry.

**Methodology.** Token counts are cumulative `input_tokens` / `output_tokens` totals for the whole
agent session, sampled immediately before starting each ticket and immediately after pushing its
branch. The delta between samples is that ticket's token cost, including *everything* the agent
did: reading source, fetching the JIRA and its comments, downloading/inspecting attachments,
building small verification prototypes, editing code, and running the test suite one or more
times.
{: .fs-4 }

**Honesty note.** This first pass did **not** route the work through the `ast-skills` MCP
server/skills themselves — it establishes a real baseline for what "read the ticket, find the
code, fix it, test it, prove it" costs an agent today using conventional grep/read/edit tooling.
A follow-up experiment (tracked as future work) should re-run comparable tickets *with* the
agent required to use the relevant AST skills (e.g. `find-class-usages`,
`find-method-callers`) wherever a text-search step would otherwise have been used, to produce a
true side-by-side comparison.
{: .fs-4 }

## Results

| JIRA | Summary | Outcome | Δ input tokens | Δ output tokens |
|---|---|---|---:|---:|
| [TIKA-4464](https://issues.apache.org/jira/browse/TIKA-4464) | iWork '13 Numbers/Pages files misdetected as `application/vnd.apple.unknown.13` | branch pushed, 40 unit + 33 integration tests passing | 17,354,029 | 84,219 |
| [TIKA-4782](https://issues.apache.org/jira/browse/TIKA-4782) | PDF with a long print-job-ticket preamble misdetected as `text/x-matlab` | branch pushed, 521 tests passing | 6,326,992 | 13,934 |
| [TIKA-4509](https://issues.apache.org/jira/browse/TIKA-4509) | Animated AVIF (`ftypavis` brand) misdetected as `video/quicktime` | branch pushed, full `tika-core` + integration-tests suites passing | 4,737,596 | 19,154 |
| **Total** | | | **28,418,617** | **117,307** |

## Notes per ticket

### TIKA-4464 — iWork 13 detection

By far the most expensive ticket. Required reverse-engineering an undocumented binary container
format (Snappy-framed protobuf blocks inside `.iwa` files) via an ad-hoc standalone Java
prototype, empirically validating byte-level format assumptions against real fixture files
(which **contradicted** both the original bug reporter's guess and a published community
reverse-engineering table), implementing a two-pass detection scheme across three call sites to
avoid a self-introduced regression in Keynote detection, and updating three test files.

### TIKA-4782 — PDF/matlab magic-offset collision

Comparatively cheap: a Tika PMC member had already diagnosed the root cause and proposed the
exact one-line-per-occurrence XML fix in the JIRA comments. Most of the token cost went to
downloading the reporter's attachment to empirically confirm the byte offset, building a
synthetic (privacy-preserving) test fixture, and running the full verification matrix
(`tika-core`, `tika-parser-pdf-module`, integration tests — 521 tests).

### TIKA-4509 — animated AVIF detection

Cheapest of the three. A maintainer had again already proposed a complete, concrete XML fix in
the JIRA thread; the remaining cost was downloading/hex-inspecting the real attachment to confirm
the magic bytes, reconciling the proposed `sub-class-of` target against existing
`heif-sequence`/`heic-sequence` precedent in `tika-mimetypes.xml`, adding a regression test, and
verifying fail-before/pass-after behavior via `git stash`.

## Takeaway

Even in a domain (binary file-format/MIME detection) where AST parsing doesn't directly apply,
having maintainers' own root-cause diagnoses available in JIRA comments cut token cost by
roughly 3–4x compared to the ticket that required original reverse-engineering. For the classes
of task this project targets — finding class usages, method callers, deprecated API usage, unused
imports, etc. — the expectation is that routing through a deterministic AST skill instead of
grep-and-read reasoning should produce a similar or larger reduction versus the un-tooled
baseline shown here. See [Install](install) to try the skills yourself, and the [Catalog](catalog)
for the full list of what's implemented today.
