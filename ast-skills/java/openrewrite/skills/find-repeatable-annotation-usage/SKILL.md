---
name: find-repeatable-annotation-usage
description: >-
  AST-based skill (java/openrewrite): Find every place in the codebase where a `@Repeatable`-meta-annotated annotation is actually used (applied one or more times), which matters when auditing custom repeatable annotations (e.g. multiple `@RolesAllowed`-style annotations on one method).
---
# Find usage of @Repeatable annotations

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find every place in the codebase where a `@Repeatable`-meta-annotated annotation is actually used (applied one or more times), which matters when auditing custom repeatable annotations (e.g. multiple `@RolesAllowed`-style annotations on one method).

## Why AST > LLM tokens

Recognizing that an annotation type is `@Repeatable` requires resolving the annotation's own meta-annotations — information a plain text search over the *usage* site simply doesn't have access to.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindRepeatableAnnotations`](https://github.com/openrewrite/rewrite)

Checks each annotation's resolved type for a `java.lang.annotation.Repeatable` meta-annotation and marks every source file/usage where a repeatable annotation appears.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindRepeatableAnnotationUsage
displayName: "Find usage of @Repeatable annotations"
description: >-
  Find every place in the codebase where a `@Repeatable`-meta-annotated annotation is actually used (applied one or more times), which matters when auditing custom repeatable annotations (e.g. multiple `@RolesAllowed`-style annotations on one method).
recipeList:
  - org.openrewrite.java.search.FindRepeatableAnnotations
```

## Inputs / Outputs

**Input**: none.
**Output**: list of files/usages of any `@Repeatable`-annotated annotation type.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-repeatable-annotation-usage/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindRepeatableAnnotationUsage
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
