---
name: find-symbol-references
description: >-
  AST-based skill (java/openrewrite): The general version of 'find every place X is used' for an arbitrary symbol (type, method, field, or variable) — the AST equivalent of an IDE's 'Find Usages'.
---
# Find all references to any symbol (generic "go to references")

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

The general version of "find every place X is used" for an arbitrary symbol (type, method, field, or variable) — the AST equivalent of an IDE's "Find Usages".

## Why AST > LLM tokens

This is the single most common LLM-token-burning grep task ("where is X used"); doing it via an IDE-grade symbol resolver is instant and 100% precise instead of approximating it via repeated text search and manual disambiguation.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindSymbols`](https://github.com/openrewrite/rewrite)

Resolves a symbol path (type/method/field) to its declaration and walks the whole source set collecting every reference to that exact resolved symbol.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindSymbolReferences
displayName: "Find all references to any symbol (generic 'go to references')"
description: >-
  The general version of "find every place X is used" for an arbitrary symbol (type, method, field, or variable) — the AST equivalent of an IDE's "Find Usages".
recipeList:
  - org.openrewrite.java.search.FindSymbols:
      symbolPattern: "com.acme.billing.Invoice#total"
```

## Inputs / Outputs

**Input**: symbol pattern.
**Output**: every reference site to that exact symbol, disambiguated from name collisions.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-symbol-references/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindSymbolReferences
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
