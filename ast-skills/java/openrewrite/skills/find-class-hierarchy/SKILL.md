---
name: find-class-hierarchy
description: >-
  AST-based skill (java/openrewrite): Given a class, list its full superclass chain and (within the codebase) every subclass — the structural equivalent of 'grep for `extends Foo`' but correct through multiple levels of inheritance.
---
# Find class hierarchy (superclasses / subclasses)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given a class, list its full superclass chain and (within the codebase) every subclass — the structural equivalent of "grep for `extends Foo`" but correct through multiple levels of inheritance.

## Why AST > LLM tokens

A plain `extends Foo` grep only finds direct subclasses one level deep and cannot resolve the superclass chain for classes defined in dependencies not present as source.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindClassHierarchy`](https://github.com/openrewrite/rewrite)

Emits the resolved supertype chain (from type attribution, including binary dependencies) for a class, and can be combined with FindImplementations for the descendant direction.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindClassHierarchy
displayName: "Find class hierarchy (superclasses / subclasses)"
description: >-
  Given a class, list its full superclass chain and (within the codebase) every subclass — the structural equivalent of "grep for `extends Foo`" but correct through multiple levels of inheritance.
recipeList:
  - org.openrewrite.java.search.FindClassHierarchy:
      fullyQualifiedClassName: com.acme.billing.AbstractInvoice
```

## Inputs / Outputs

**Input**: fully qualified class name.
**Output**: ordered list of supertypes; combine with find-interface-implementations for subclasses.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-class-hierarchy/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindClassHierarchy
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
