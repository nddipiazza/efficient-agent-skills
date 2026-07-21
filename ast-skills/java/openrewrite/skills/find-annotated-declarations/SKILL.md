---
name: find-annotated-declarations
description: >-
  AST-based skill (java/openrewrite): Given an annotation (e.g. `@Deprecated`, `@Transactional`, a custom `@FeatureFlag`), find every class, method, and field it's applied to, across the codebase.
---
# Find all classes/methods/fields carrying an annotation

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given an annotation (e.g. `@Deprecated`, `@Transactional`, a custom `@FeatureFlag`), find every class, method, and field it's applied to, across the codebase.

## Why AST > LLM tokens

Grepping for `@Transactional` breaks on multi-line annotations with arguments, meta-annotations (an annotation that is itself annotated with the target), and annotations referenced via a different simple name due to static-import-style aliasing.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindAnnotations`](https://github.com/openrewrite/rewrite)

Matches annotations by fully-qualified type (optionally by an AnnotationMatcher pattern including argument values) against the type-attributed LST, regardless of formatting or import style.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindAnnotatedDeclarations
displayName: "Find all classes/methods/fields carrying an annotation"
description: >-
  Given an annotation (e.g. `@Deprecated`, `@Transactional`, a custom `@FeatureFlag`), find every class, method, and field it's applied to, across the codebase.
recipeList:
  - org.openrewrite.java.search.FindAnnotations:
      annotationPattern: "@org.springframework.transaction.annotation.Transactional"
```

## Inputs / Outputs

**Input**: fully qualified annotation type (or annotation-matcher pattern).
**Output**: list of `{file, line, declarationKind}` for every annotated declaration.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-annotated-declarations/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindAnnotatedDeclarations
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
