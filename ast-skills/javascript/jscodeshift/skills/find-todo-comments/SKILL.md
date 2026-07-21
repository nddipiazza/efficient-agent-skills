---
name: find-todo-comments
description: >-
  AST-based skill (javascript/jscodeshift): Find every TODO/FIXME/HACK/XXX marker comment in a file, together with what kind of declaration or statement it documents, for triaging tech debt.
---
# Find TODO/FIXME comments with structural context

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-todo-comments.js`](../../src/transforms/find-todo-comments.js), [`find-todo-comments.test.js`](../../src/transforms/__tests__/find-todo-comments.test.js).

## Problem

Find every TODO/FIXME/HACK/XXX marker comment in a file, together with what kind of
declaration or statement it documents, for triaging tech debt.

## Why AST > LLM tokens

A raw grep for "TODO" returns a flat list of matching lines with no idea what code each
comment is attached to. Walking the AST's comment attachments reports which node (function,
class, variable, etc.) each marker comment documents.

## AST approach

jscodeshift transform: [`src/transforms/find-todo-comments.js`](../../src/transforms/find-todo-comments.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: (none)
**Output**: a summary block listing each marker, the AST node type it's attached to, and its text.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-todo-comments.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-todo-comments.js (none) /path/to/target/src
```
