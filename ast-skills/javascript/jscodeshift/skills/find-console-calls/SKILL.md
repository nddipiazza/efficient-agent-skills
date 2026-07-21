---
name: find-console-calls
description: >-
  AST-based skill (javascript/jscodeshift): Find every `console.log`/`console.warn`/etc. call left in source, a common pre-merge cleanup task, optionally scoped to one method (e.g. just `console.log`).
---
# Find console.* debug calls

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-console-calls.js`](../../src/transforms/find-console-calls.js), [`find-console-calls.test.js`](../../src/transforms/__tests__/find-console-calls.test.js).

## Problem

Find every `console.log`/`console.warn`/etc. call left in source, a common pre-merge
cleanup task, optionally scoped to one method (e.g. just `console.log`).

## Why AST > LLM tokens

Grepping for "console." also matches comments, strings, and any local variable named
`console` that shadows the global (e.g. a test double). The AST walk below resolves the
callee as a real `console` binding via scope lookup, so a shadowed local is correctly
excluded.

## AST approach

jscodeshift transform: [`src/transforms/find-console-calls.js`](../../src/transforms/find-console-calls.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: (none, or --method=log to restrict to one method)
**Output**: one marker comment per matching console call.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-console-calls.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-console-calls.js (none, or --method=log to restrict to one method) /path/to/target/src
```
