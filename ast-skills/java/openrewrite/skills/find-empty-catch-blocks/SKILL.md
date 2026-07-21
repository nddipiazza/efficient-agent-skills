---
name: find-empty-catch-blocks
description: >-
  AST-based skill (java/openrewrite): Find every `catch` block that has no statements in its body — a classic silently-swallowed exception anti-pattern that's a common target of code review / security audits.
---
# Find empty catch blocks (swallowed exceptions)

**Status:** `implemented` — custom recipe with unit tests: [`FindEmptyCatchBlocks.java`](../../src/main/java/dev/nddipiazza/astskills/FindEmptyCatchBlocks.java), [`FindEmptyCatchBlocksTest.java`](../../src/test/java/dev/nddipiazza/astskills/FindEmptyCatchBlocksTest.java).

## Problem

Find every `catch` block that has no statements in its body — a classic silently-swallowed
exception anti-pattern that's a common target of code review / security audits.

## Why AST > LLM tokens

A naive grep for `catch (...) {}` or `catch (...) { }` breaks the instant a developer reformats
the braces onto separate lines, adds a blank line, or writes a comment (`// intentionally
ignored`) inside the block — an LLM then has to open every `catch` in the codebase and read its
body to decide whether it's "really" empty. An AST visitor inspects the actual list of statements
in the catch block's body directly, so formatting and comments never affect the result.

## AST approach

Custom recipe: [`dev.nddipiazza.astskills.FindEmptyCatchBlocks`](../../src/main/java/dev/nddipiazza/astskills/FindEmptyCatchBlocks.java)

A `JavaIsoVisitor` that overrides `visitCatch(J.Try.Catch, ExecutionContext)` and checks
`catch.getBody().getStatements().isEmpty()`, marking matches with `SearchResult.found(...)`.

## Inputs / Outputs

**Input**: none (run against a module's source set).
**Output**: one search-result marker per empty `catch` block, with the exception type being
swallowed, e.g. `empty catch block swallows java.lang.Exception`.

## How to run

From `java/openrewrite/`:

```bash
mvn test -Dtest=FindEmptyCatchBlocksTest
```

Or, against an arbitrary target project once packaged:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=dev.nddipiazza.astskills:ast-skills-openrewrite:0.1.0-SNAPSHOT \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.FindEmptyCatchBlocks \
    -f /path/to/target/project/pom.xml
```
