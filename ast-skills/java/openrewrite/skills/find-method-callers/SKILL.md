---
name: find-method-callers
description: >-
  AST-based skill (java/openrewrite): Given a method signature (e.g. `com.acme.billing.Invoice sendReminder(..)`), find every call site across the codebase.
---
# Find every caller of a method

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given a method signature (e.g. `com.acme.billing.Invoice sendReminder(..)`), find every call site across the codebase.

## Why AST > LLM tokens

Grepping for `sendReminder(` matches overloaded/unrelated methods of the same name on different types, misses calls made via a variable of an interface/supertype, and can't tell a method reference (`Invoice::sendReminder`) from a call.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindMethods`](https://github.com/openrewrite/rewrite)

Matches invocations (and optionally method references) against a type-attributed `MethodMatcher` pattern, so only real calls to that exact resolved method are returned.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindMethodCallers
displayName: "Find every caller of a method"
description: >-
  Given a method signature (e.g. `com.acme.billing.Invoice sendReminder(..)`), find every call site across the codebase.
recipeList:
  - org.openrewrite.java.search.FindMethods:
      methodPattern: "com.acme.billing.Invoice sendReminder(..)"
      matchOverrides: true
```

## Inputs / Outputs

**Input**: OpenRewrite method pattern (`<Type> <name>(<args>)`).
**Output**: list of `{file, line}` call sites, including calls through interfaces/supertypes.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-method-callers/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindMethodCallers
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
