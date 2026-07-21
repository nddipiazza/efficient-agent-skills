---
name: diagnose-missing-type-information
description: >-
  AST-based skill (java/openrewrite): Before trusting the results of any of the other type-attribution-dependent skills in this catalog, check whether the LST for a module actually has complete type information — incomplete classpaths or parse failures silently degrade every other search/refactor skill's accuracy.
---
# Diagnose missing/broken type attribution (sanity-check other skills)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Before trusting the results of any of the other type-attribution-dependent skills in this catalog, check whether the LST for a module actually has complete type information — incomplete classpaths or parse failures silently degrade every other search/refactor skill's accuracy.

## Why AST > LLM tokens

An LLM has no way to know whether an OpenRewrite (or any parser's) type resolution silently failed for part of a codebase; this diagnostic recipe surfaces exactly which AST nodes are missing or have malformed type attribution so you know when to trust vs. distrust every other skill's output.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindMissingTypes`](https://github.com/openrewrite/rewrite)

Walks every identifier, variable, method invocation/declaration, and class declaration checking that its resolved `JavaType` is well-formed, flagging each node where type attribution is missing or inconsistent.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.DiagnoseMissingTypeInformation
displayName: "Diagnose missing/broken type attribution (sanity-check other skills)"
description: >-
  Before trusting the results of any of the other type-attribution-dependent skills in this catalog, check whether the LST for a module actually has complete type information — incomplete classpaths or parse failures silently degrade every other search/refactor skill's accuracy.
recipeList:
  - org.openrewrite.java.search.FindMissingTypes:
      checkDocumentation: false
```

## Inputs / Outputs

**Input**: none.
**Output**: list of `{file, line, reason}` for every AST node with missing/malformed type information — run this first when other skills' results look suspicious.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/diagnose-missing-type-information/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.DiagnoseMissingTypeInformation
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
