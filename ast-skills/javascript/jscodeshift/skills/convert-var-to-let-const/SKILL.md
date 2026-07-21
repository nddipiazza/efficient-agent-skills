---
name: convert-var-to-let-const
description: >-
  AST-based skill (javascript/jscodeshift): Convert legacy `var` declarations to `const` (if never reassigned) or `let` (if reassigned) - the classic 'modernize old JS' codemod.
---
# Modernize var declarations to let/const

**Status:** `implemented` - jscodeshift transform with jest tests: [`convert-var-to-let-const.js`](../../src/transforms/convert-var-to-let-const.js), [`convert-var-to-let-const.test.js`](../../src/transforms/__tests__/convert-var-to-let-const.test.js).

## Problem

Convert legacy `var` declarations to `const` (if never reassigned) or `let` (if
reassigned) - the classic "modernize old JS" codemod.

## Why AST > LLM tokens

Deciding const vs. let correctly requires finding every assignment/increment/decrement to
the variable across its entire enclosing scope, not just the next line. The AST walk below
uses scope-aware lookups to check every `AssignmentExpression`/`UpdateExpression` target in
the binding's scope before deciding.

## AST approach

jscodeshift transform: [`src/transforms/convert-var-to-let-const.js`](../../src/transforms/convert-var-to-let-const.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: (none)
**Output**: the file with every `var` rewritten to `const` or `let` as appropriate.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/convert-var-to-let-const.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/convert-var-to-let-const.js (none) /path/to/target/src
```
