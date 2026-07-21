---
name: find-interface-implementations
description: >-
  AST-based skill (java/openrewrite): Given an interface (e.g. `com.acme.PaymentGateway`), find every class that implements it, and every override of a given abstract/interface method.
---
# Find all implementations of an interface / abstract method

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Given an interface (e.g. `com.acme.PaymentGateway`), find every class that implements it, and every override of a given abstract/interface method.

## Why AST > LLM tokens

Text search for `implements PaymentGateway` misses multi-level implementation (class implements a subinterface), and can't find overrides of a specific method without manually cross-referencing every implementing class.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindImplementations`](https://github.com/openrewrite/rewrite)

Uses the type hierarchy already resolved in the LST to walk from an interface/abstract method down to every concrete implementation, including indirect ones.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindInterfaceImplementations
displayName: "Find all implementations of an interface / abstract method"
description: >-
  Given an interface (e.g. `com.acme.PaymentGateway`), find every class that implements it, and every override of a given abstract/interface method.
recipeList:
  - org.openrewrite.java.search.FindImplementations:
      fullyQualifiedTypeName: com.acme.PaymentGateway
```

## Inputs / Outputs

**Input**: fully qualified interface/abstract-method owner name.
**Output**: list of implementing classes and the file/line of each implementation.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-interface-implementations/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindInterfaceImplementations
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
