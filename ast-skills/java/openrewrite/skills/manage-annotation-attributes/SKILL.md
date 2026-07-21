---
name: manage-annotation-attributes
description: >-
  AST-based skill (java/openrewrite): Bulk-edit annotation usages: set/override an attribute value (e.g. bump a `@Timeout(30)` to `@Timeout(60)` everywhere), rename an attribute, or strip an annotation (or one of its attributes) entirely.
---
# Add, update, or remove annotation attributes across the codebase

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Bulk-edit annotation usages: set/override an attribute value (e.g. bump a `@Timeout(30)` to `@Timeout(60)` everywhere), rename an attribute, or strip an annotation (or one of its attributes) entirely.

## Why AST > LLM tokens

Annotations can span multiple lines, use different attribute orderings, rely on default values, or reference constants — a text-based find/replace on `@Timeout(30)` misses any of these variations, while an AST edit targets the resolved annotation attribute directly regardless of formatting.

## AST approach

Recipe class: [`org.openrewrite.java.AddOrUpdateAnnotationAttribute / RemoveAnnotation / RemoveAnnotationAttribute / ChangeAnnotationAttributeName / ReplaceAnnotation`](https://github.com/openrewrite/rewrite)

Each recipe operates on the resolved `J.Annotation` node matched by fully-qualified annotation type, so multi-line formatting, attribute order, and default values are all handled correctly.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.ManageAnnotationAttributes
displayName: "Add, update, or remove annotation attributes across the codebase"
description: >-
  Bulk-edit annotation usages: set/override an attribute value (e.g. bump a `@Timeout(30)` to `@Timeout(60)` everywhere).
recipeList:
  - org.openrewrite.java.AddOrUpdateAnnotationAttribute:
      annotationType: com.acme.Timeout
      attributeName: value
      attributeValue: "60"
```

## Inputs / Outputs

**Input**: annotation type + attribute name/value (or the annotation pattern to remove).
**Output**: every matching annotation usage updated/removed consistently.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/manage-annotation-attributes/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.ManageAnnotationAttributes
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
