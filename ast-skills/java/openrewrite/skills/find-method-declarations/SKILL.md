---
name: find-method-declarations
description: >-
  AST-based skill (java/openrewrite): Given a method signature or pattern, find only its declaration(s) — e.g. across an interface and all its implementations — separate from call sites.
---
# Find where a method is declared (not called)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given a method signature or pattern, find only its declaration(s) — e.g. across an interface and all its implementations — separate from call sites.

## Why AST > LLM tokens

Distinguishing "where is this declared" from "where is this called" via text search means manually filtering out every invocation line by eye; a parser knows the difference by construction.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindMethodDeclaration`](https://github.com/openrewrite/rewrite)

Matches `J.MethodDeclaration` nodes (not invocations) against a method pattern, directly answering "where is this defined" queries.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindMethodDeclarations
displayName: "Find where a method is declared (not called)"
description: >-
  Given a method signature or pattern, find only its declaration(s) — e.g. across an interface and all its implementations — separate from call sites.
recipeList:
  - org.openrewrite.java.search.FindMethodDeclaration:
      methodPattern: "com.acme.PaymentGateway charge(..)"
```

## Inputs / Outputs

**Input**: method pattern.
**Output**: list of declaration sites only (interface + every override).

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-method-declarations/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindMethodDeclarations
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
