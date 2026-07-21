---
name: find-classes-extending
description: >-
  AST-based skill (javascript/jscodeshift): Find every class that directly extends a given base class (e.g. `React.Component`, `Error`), as a precursor to a framework migration or an audit of a base class's usage.
---
# Find classes extending a specific base class

**Status:** `implemented` - jscodeshift transform with jest tests: [`find-classes-extending.js`](../../src/transforms/find-classes-extending.js), [`find-classes-extending.test.js`](../../src/transforms/__tests__/find-classes-extending.test.js).

## Problem

Find every class that directly extends a given base class (e.g. `React.Component`,
`Error`), as a precursor to a framework migration or an audit of a base class's usage.

## Why AST > LLM tokens

A text search for "extends BaseName" breaks on member-expression base classes
(`extends Foo.Bar`) and can't distinguish a real extends-clause reference from the base name
appearing anywhere else in the file. The AST walk below resolves the `superClass` expression
of every `ClassDeclaration` directly.

## AST approach

jscodeshift transform: [`src/transforms/find-classes-extending.js`](../../src/transforms/find-classes-extending.js)

Parses the file with jscodeshift's default (Babel) parser into an AST, matches the relevant
node type(s) exactly, and reports/rewrites only the matching nodes - no reading or reasoning
over raw source text required.

## Inputs / Outputs

**Input**: --baseName=Component
**Output**: one marker comment per class declaration extending the given base.

## How to run

From `javascript/jscodeshift/`:

```bash
npx jest src/transforms/__tests__/find-classes-extending.test.js
```

Or, against a real project once dependencies are installed:

```bash
npx jscodeshift -t src/transforms/find-classes-extending.js --baseName=Component /path/to/target/src
```
