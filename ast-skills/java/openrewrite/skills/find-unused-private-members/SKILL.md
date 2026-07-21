---
name: find-unused-private-members
description: >-
  AST-based skill (java/openrewrite): Identify private methods/fields/local variables that are declared but never referenced anywhere reachable, i.e. dead code candidates.
---
# Find unused private fields, methods, and local variables

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Identify private methods/fields/local variables that are declared but never referenced anywhere reachable, i.e. dead code candidates.

## Why AST > LLM tokens

Reliable dead-code detection requires full reference-graph analysis (reflection edge cases aside) — grep-based heuristics produce large numbers of false positives/negatives for overloaded names or fields shadowed in inner classes.

## AST approach

Recipe class: [`org.openrewrite.staticanalysis.RemoveUnusedPrivateMethods / RemoveUnusedPrivateFields / RemoveUnusedLocalVariables`](https://github.com/openrewrite/rewrite)

Each recipe performs full-file reference analysis using the type-attributed LST to prove there is no real reference before flagging/removing a private member.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindUnusedPrivateMembers
displayName: "Find unused private fields, methods, and local variables"
description: >-
  Identify private methods/fields/local variables that are declared but never referenced anywhere reachable, i.e. dead code candidates.
recipeList:
  - org.openrewrite.staticanalysis.RemoveUnusedPrivateMethods
  - org.openrewrite.staticanalysis.RemoveUnusedPrivateFields
  - org.openrewrite.staticanalysis.RemoveUnusedLocalVariables
```

## Inputs / Outputs

**Input**: none.
**Output**: list of unused declarations (or, if run as a refactor, the cleaned-up source).

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-unused-private-members/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindUnusedPrivateMembers
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
