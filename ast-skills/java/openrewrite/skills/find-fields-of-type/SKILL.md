---
name: find-fields-of-type
description: >-
  AST-based skill (java/openrewrite): Find every field declaration across the codebase whose declared (or generic parameter) type matches a given class — e.g. 'every field of type `ObjectMapper`' to audit configuration consistency.
---
# Find all fields of a given type

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find every field declaration across the codebase whose declared (or generic parameter) type matches a given class — e.g. "every field of type `ObjectMapper`" to audit configuration consistency.

## Why AST > LLM tokens

A grep for the type name inside field declarations can't distinguish a field type from a local variable, method parameter, or an unrelated identifier that happens to contain the same substring.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindFieldsOfType`](https://github.com/openrewrite/rewrite)

Filters `J.VariableDeclarations` nodes at field scope by their resolved JavaType, ignoring locals/parameters entirely.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindFieldsOfType
displayName: "Find all fields of a given type"
description: >-
  Find every field declaration across the codebase whose declared (or generic parameter) type matches a given class — e.g. "every field of type `ObjectMapper`" to audit configuration consistency.
recipeList:
  - org.openrewrite.java.search.FindFieldsOfType:
      fullyQualifiedTypeName: com.fasterxml.jackson.databind.ObjectMapper
```

## Inputs / Outputs

**Input**: fully qualified type name.
**Output**: list of `{file, line, fieldName, owningClass}`.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-fields-of-type/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindFieldsOfType
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
