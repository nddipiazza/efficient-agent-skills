---
name: find-ignored-method-results
description: >-
  AST-based skill (java/openrewrite): Find call sites where the return value of a method is computed but never used as a statement's result — e.g. an immutable builder's `withX(...)` call whose result is dropped, or a `Future`/`CompletableFuture` whose completion is never checked.
---
# Find ignored return values (result-of-call-ignored)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find call sites where the return value of a method is computed but never used as a statement's result — e.g. an immutable builder's `withX(...)` call whose result is dropped, or a `Future`/`CompletableFuture` whose completion is never checked.

## Why AST > LLM tokens

Whether a method call's result is 'ignored' depends on its statement context (is it the entire expression statement, or is the result assigned/returned/passed on?) — trivial for an AST that already models statements and expressions separately, tedious to determine from raw text for every call site.

## AST approach

Recipe class: [`org.openrewrite.java.search.ResultOfMethodCallIgnored`](https://github.com/openrewrite/rewrite)

Matches invocations of a method pattern that appear as a bare expression statement (i.e. the return value isn't captured, chained, or otherwise used).

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindIgnoredMethodResults
displayName: "Find ignored return values (result-of-call-ignored)"
description: >-
  Find call sites where the return value of a method is computed but never used as a statement's result — e.g. an immutable builder's `withX(...)` call whose result is dropped, or a `Future`/`CompletableFuture` whose completion is never checked.
recipeList:
  - org.openrewrite.java.search.ResultOfMethodCallIgnored:
      methodPattern: "java.util.concurrent.Future get()"
      matchOverrides: true
```

## Inputs / Outputs

**Input**: method pattern for the method whose return value must not be ignored.
**Output**: list of `{file, line}` call sites where the result is silently dropped.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-ignored-method-results/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindIgnoredMethodResults
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
