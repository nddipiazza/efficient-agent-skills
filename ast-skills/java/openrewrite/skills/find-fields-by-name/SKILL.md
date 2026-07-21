---
name: find-fields-by-name
description: >-
  AST-based skill (java/openrewrite): Given a type and a field name (e.g. `com.acme.Config#DEFAULT_TIMEOUT`), find every read/write of that exact field across the codebase, including field access, plain identifier use, and method references.
---
# Find every use of a specific field

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given a type and a field name (e.g. `com.acme.Config#DEFAULT_TIMEOUT`), find every read/write of that exact field across the codebase, including field access, plain identifier use, and method references.

## Why AST > LLM tokens

A grep for `DEFAULT_TIMEOUT` matches unrelated fields/variables with the same name on other classes, local variables that shadow it, and comments; it can't tell a real field access on the right type from a coincidental name match.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindFields`](https://github.com/openrewrite/rewrite)

Matches `J.FieldAccess`, `J.Identifier`, and `J.MemberReference` nodes whose resolved field type/owner matches the given type and field name (optionally including inherited fields via `matchInherited`).

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindFieldsByName
displayName: "Find every use of a specific field"
description: >-
  Given a type and a field name (e.g. `com.acme.Config#DEFAULT_TIMEOUT`), find every read/write of that exact field across the codebase, including field access, plain identifier use, and method references.
recipeList:
  - org.openrewrite.java.search.FindFields:
      fullyQualifiedTypeName: com.acme.Config
      fieldName: DEFAULT_TIMEOUT
      matchInherited: false
```

## Inputs / Outputs

**Input**: fully qualified owning type + field name.
**Output**: list of `{file, line}` for every real access to that exact field.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-fields-by-name/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindFieldsByName
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
