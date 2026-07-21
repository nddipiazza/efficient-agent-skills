---
name: remove-unused-imports
description: >-
  AST-based skill (java/openrewrite): Detect import statements that are no longer referenced anywhere in the file (common after refactors) and remove them.
---
# Find & remove unused imports

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Detect import statements that are no longer referenced anywhere in the file (common after refactors) and remove them.

## Why AST > LLM tokens

An LLM must mentally cross-reference every import against every identifier used in the whole file body (including nested/inner classes and static imports) — trivial for a compiler-grade AST, error-prone for token-based reasoning.

## AST approach

Recipe class: [`org.openrewrite.java.RemoveUnusedImports`](https://github.com/openrewrite/rewrite)

Uses the resolved reference graph built during LST parsing to know exactly which imports have zero real usages, including static and wildcard imports.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.RemoveUnusedImports
displayName: "Find & remove unused imports"
description: >-
  Detect import statements that are no longer referenced anywhere in the file (common after refactors) and remove them.
recipeList:
  - org.openrewrite.java.RemoveUnusedImports
```

## Inputs / Outputs

**Input**: none.
**Output**: modified source files with dead imports removed; safe/idempotent.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/remove-unused-imports/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.RemoveUnusedImports
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
