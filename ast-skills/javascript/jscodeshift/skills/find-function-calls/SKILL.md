---
name: find-function-calls
description: >-
  AST-based skill (javascript/jscodeshift): Enumerate every call site of a given function name across a codebase - a routine first step before renaming a function, changing its signature, or assessing the blast radius of a behavior change.
---
# Find every call to a specific function

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-function-calls.js`](../../src/transforms/find-function-calls.js), [`find-function-calls.test.js`](../../src/transforms/__tests__/find-function-calls.test.js).

## Problem

Enumerate every call site of a given function name across a codebase - a routine
first step before renaming a function, changing its signature, or assessing the blast radius
of a behavior change.

## Why AST > LLM tokens

Grepping for the function name as text also matches string literals, comments, property
names on unrelated objects, and any other identifier that happens to share the spelling. An
LLM reading the grep results has to manually filter out every false positive by re-reading
surrounding context; a parsed AST already distinguishes a `CallExpression` whose callee is
that specific bare identifier from every other kind of occurrence.

## AST approach

jscodeshift transform: [`src/transforms/find-function-calls.js`](../../src/transforms/find-function-calls.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: --functionName=doThing
**Output**: one marker comment per call site naming the function that was called.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-function-calls.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-function-calls.js --functionName=doThing /path/to/target/src
```
