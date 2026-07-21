---
name: list-exported-api-surface
description: >-
  AST-based skill (javascript/jscodeshift): Enumerate every named export, re-export, and the default export of a module - the ESM equivalent of 'what is this module's public API' - before a breaking-change review or documentation pass.
---
# List a module's exported (public) API surface

**Status:** `implemented` - jscodeshift transform with jest tests: [`list-exported-api-surface.js`](../../src/transforms/list-exported-api-surface.js), [`list-exported-api-surface.test.js`](../../src/transforms/__tests__/list-exported-api-surface.test.js).

## Problem

Enumerate every named export, re-export, and the default export of a module - the ESM
equivalent of "what is this module's public API" - before a breaking-change review or
documentation pass.

## Why AST > LLM tokens

Determining what's actually exported requires tracing every `export` statement and its
specifiers, including re-exports (`export { x }`) and the default export, rather than
assuming every top-level declaration is part of the public surface. The AST walk below
matches `ExportNamedDeclaration`/`ExportDefaultDeclaration` nodes directly.

## AST approach

jscodeshift transform: [`src/transforms/list-exported-api-surface.js`](../../src/transforms/list-exported-api-surface.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: (none)
**Output**: one marker comment per exported declaration/re-export/default export.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/list-exported-api-surface.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/list-exported-api-surface.js (none) /path/to/target/src
```
