---
name: find-unused-imports
description: >-
  AST-based skill (javascript/jscodeshift): List every imported binding that is never referenced elsewhere in the file, so dead imports can be cleaned up - and optionally delete them automatically.
---
# Find (and optionally remove) unused imports

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-unused-imports.js`](../../src/transforms/find-unused-imports.js), [`find-unused-imports.test.js`](../../src/transforms/__tests__/find-unused-imports.test.js).

## Problem

List every imported binding that is never referenced elsewhere in the file, so dead
imports can be cleaned up - and optionally delete them automatically.

## Why AST > LLM tokens

Determining "is this import actually used" requires counting real references anywhere in
the file, including inside nested functions, JSX, and template literals - not just the next
few lines. An LLM checking this by eye across a large file is slow and error-prone; the AST
walk below counts identifier references exactly, once, for every specifier.

## AST approach

jscodeshift transform: [`src/transforms/find-unused-imports.js`](../../src/transforms/find-unused-imports.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: (none, or --remove=true to delete them)
**Output**: either a marker comment listing unused specifiers, or (with --remove=true) the file
with unused imports/specifiers deleted.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-unused-imports.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-unused-imports.js (none, or --remove=true to delete them) /path/to/target/src
```
