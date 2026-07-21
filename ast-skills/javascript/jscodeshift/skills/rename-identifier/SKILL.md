---
name: rename-identifier
description: >-
  AST-based skill (javascript/jscodeshift): Rename a top-level function, class, or variable, updating its declaration and every real reference, without touching unrelated identifiers, property names, or object keys that happen to share the same spelling.
---
# Rename an identifier across a file

**Status:** `implemented` - jscodeshift transform with jest tests: [`rename-identifier.js`](../../src/transforms/rename-identifier.js), [`rename-identifier.test.js`](../../src/transforms/__tests__/rename-identifier.test.js).

## Problem

Rename a top-level function, class, or variable, updating its declaration and every
real reference, without touching unrelated identifiers, property names, or object keys that
happen to share the same spelling.

## Why AST > LLM tokens

A text find/replace cannot distinguish `oldName` the variable from `oldName` used as an
object property key, a different local variable in a nested scope, or a string. The AST walk
below only renames `Identifier` nodes, and explicitly skips non-computed property keys so
unrelated same-named object properties are left alone.

## AST approach

jscodeshift transform: [`src/transforms/rename-identifier.js`](../../src/transforms/rename-identifier.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: --from=oldName --to=newName
**Output**: the file with the identifier renamed everywhere it is referenced as a binding.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/rename-identifier.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/rename-identifier.js --from=oldName --to=newName /path/to/target/src
```
