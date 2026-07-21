---
name: find-imports-of-module
description: >-
  AST-based skill (javascript/jscodeshift): Find every place a given module/package is imported (ESM `import` or CommonJS `require`) and what local name(s) it is bound to, e.g. before removing a dependency or auditing what parts of a large library are actually used.
---
# Find every import of a specific module

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-imports-of-module.js`](../../src/transforms/find-imports-of-module.js), [`find-imports-of-module.test.js`](../../src/transforms/__tests__/find-imports-of-module.test.js).

## Problem

Find every place a given module/package is imported (ESM `import` or CommonJS
`require`) and what local name(s) it is bound to, e.g. before removing a dependency or
auditing what parts of a large library are actually used.

## Why AST > LLM tokens

Text search for the module specifier also matches the module's name appearing inside
unrelated strings/comments and cannot tell you what local alias the import was bound to
(`import { debounce as db } from 'lodash'`). The AST resolves `ImportDeclaration`/`require()`
nodes directly and exposes the bound local names.

## AST approach

jscodeshift transform: [`src/transforms/find-imports-of-module.js`](../../src/transforms/find-imports-of-module.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: --moduleName=lodash
**Output**: one marker comment per import/require site, listing the bound local name(s).

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-imports-of-module.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-imports-of-module.js --moduleName=lodash /path/to/target/src
```
