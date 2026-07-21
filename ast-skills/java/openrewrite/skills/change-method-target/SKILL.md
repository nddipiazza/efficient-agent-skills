---
name: change-method-target
description: >-
  AST-based skill (java/openrewrite): Redirect calls from an instance/utility method to a different type's static (or instance) method with the same effective behavior — the mechanical part of migrating e.g. `ImmutableSet.of(...)` (Guava) call sites to `Set.of(...)` (JDK).
---
# Retarget a method call to a different (often static) type

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Redirect calls from an instance/utility method to a different type's static (or instance) method with the same effective behavior — the mechanical part of migrating e.g. `ImmutableSet.of(...)` (Guava) call sites to `Set.of(...)` (JDK).

## Why AST > LLM tokens

This kind of migration requires rewriting the call's receiver, adjusting imports, and sometimes widening the return type, all while preserving arguments exactly — doing this by hand across hundreds of call sites is exactly the repetitive, error-prone task an LLM would otherwise spend enormous token budgets on.

## AST approach

Recipe class: [`org.openrewrite.java.ChangeMethodTargetToStatic`](https://github.com/openrewrite/rewrite)

Matches call sites against a method pattern and rewrites them to a static call on a new target type, updating imports and (optionally) the resulting expression's type; sibling recipes `ChangeMethodTargetToVariable` and `ChangeMethodInvocationReturnType` cover retargeting to an existing variable and narrowing/widening just the return type, respectively.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.ChangeMethodTarget
displayName: "Retarget a method call to a different (often static) type"
description: >-
  Redirect calls from an instance/utility method to a different type's static (or instance) method with the same effective behavior — the mechanical part of migrating e.g. `ImmutableSet.of(...)` (Guava) call sites to `Set.of(...)` (JDK).
recipeList:
  - org.openrewrite.java.ChangeMethodTargetToStatic:
      methodPattern: "com.google.common.collect.ImmutableSet of(..)"
      fullyQualifiedTargetTypeName: java.util.Set
      returnType: java.util.Set
```

## Inputs / Outputs

**Input**: method pattern, new target type, optional new return type.
**Output**: every matching call site retargeted, imports adjusted automatically.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/change-method-target/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.ChangeMethodTarget
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
