---
name: find-class-usages
description: >-
  AST-based skill (java/openrewrite): Given a fully-qualified type name (e.g. `com.acme.billing.Invoice`), find every file and line where that type is referenced (imports, field types, method params/returns, generics, casts, instanceof), across an entire codebase.
---
# Find every usage of a class/type

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given a fully-qualified type name (e.g. `com.acme.billing.Invoice`), find every file and line where that type is referenced (imports, field types, method params/returns, generics, casts, instanceof), across an entire codebase.

## Why AST > LLM tokens

Text search for `Invoice` matches unrelated classes with the same simple name, comments, string literals, and Javadoc, and misses usages that only reference the type via a wildcard import or fully-qualified inline name. It forces an LLM to load every candidate file into context to disambiguate.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindTypes`](https://github.com/openrewrite/rewrite)

Walks the type-attributed LST and marks every reference whose *resolved* JavaType matches the target, independent of import style or simple-name collisions.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindClassUsages
displayName: "Find every usage of a class/type"
description: >-
  Given a fully-qualified type name (e.g. `com.acme.billing.Invoice`), find every file and line where that type is referenced (imports, field types, method params/returns, generics, casts, instanceof), across an entire codebase.
recipeList:
  - org.openrewrite.java.search.FindTypes:
      fullyQualifiedTypeName: com.acme.billing.Invoice
      checkAssignability: false
```

## Inputs / Outputs

**Input**: fully qualified type name.
**Output**: list of `{file, line, kind}` search-result markers for every real usage — no source re-reading required.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-class-usages/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindClassUsages
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
