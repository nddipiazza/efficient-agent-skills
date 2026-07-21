---
name: find-deprecated-api-usage
description: >-
  AST-based skill (java/openrewrite): Before a library upgrade, find every call site in the codebase that uses a class, method, or field marked `@Deprecated` (including ones deprecated in a dependency, not just local code).
---
# Find usage of deprecated APIs

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Before a library upgrade, find every call site in the codebase that uses a class, method, or field marked `@Deprecated` (including ones deprecated in a dependency, not just local code).

## Why AST > LLM tokens

An LLM would otherwise need to read every dependency's Javadoc/source and cross-reference it against every call site in the codebase by hand — extremely token-expensive and easy to miss transitively deprecated members.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindDeprecatedMethods / FindDeprecatedClasses / FindDeprecatedFields`](https://github.com/openrewrite/rewrite)

Reads the `@Deprecated` type attribution straight from resolved classpath types (source or binary), so it finds deprecations declared in third-party jars with zero extra reading.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindDeprecatedApiUsage
displayName: "Find usage of deprecated APIs"
description: >-
  Before a library upgrade, find every call site in the codebase that uses a class, method, or field marked `@Deprecated` (including ones deprecated in a dependency, not just local code).
recipeList:
  - org.openrewrite.java.search.FindDeprecatedMethods:
      ignoreMethodsWithNoImplementation: false
  - org.openrewrite.java.search.FindDeprecatedClasses
  - org.openrewrite.java.search.FindDeprecatedFields
```

## Inputs / Outputs

**Input**: none required (scans whole module); optionally restrict by package pattern.
**Output**: list of every deprecated-API use site, ready for a migration recipe.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-deprecated-api-usage/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindDeprecatedApiUsage
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
