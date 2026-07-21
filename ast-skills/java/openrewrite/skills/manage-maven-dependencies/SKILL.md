---
name: manage-maven-dependencies
description: >-
  AST-based skill (java/openrewrite): Add a dependency only where a given type is actually used (with the correct scope inferred from main vs. test source sets), remove a dependency, swap one dependency's coordinates for another, or add a transitive-dependency exclusion — across every `pom.xml` in a multi-module build.
---
# Add, remove, retarget, or exclude a Maven dependency

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Add a dependency only where a given type is actually used (with the correct scope inferred from main vs. test source sets), remove a dependency, swap one dependency's coordinates for another, or add a transitive-dependency exclusion — across every `pom.xml` in a multi-module build.

## Why AST > LLM tokens

Correctly scoping a dependency addition (compile vs. test), or knowing which of several `pom.xml` files in a multi-module reactor actually needs the change, requires understanding the resolved Maven model and which source sets reference which types — not just editing whichever pom.xml happens to contain a similar-looking dependency block.

## AST approach

Recipe class: [`org.openrewrite.maven.AddDependency / RemoveDependency / ChangeDependencyGroupIdAndArtifactId / ExcludeDependency`](https://github.com/openrewrite/rewrite)

`AddDependency` only adds the dependency to modules that actually reference a given type (`onlyIfUsing`), inferring compile vs. test scope from where the type is used. `RemoveDependency`/`ChangeDependencyGroupIdAndArtifactId`/`ExcludeDependency` operate on the resolved dependency graph, not just the literal XML the developer wrote (so they also catch dependencies pulled in via a parent/BOM).

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.ManageMavenDependencies
displayName: "Add, remove, retarget, or exclude a Maven dependency"
description: >-
  Add a dependency only where a given type is actually used (with the correct scope inferred from main vs. test source sets).
recipeList:
  - org.openrewrite.maven.AddDependency:
      groupId: com.google.guava
      artifactId: guava
      version: 33.X
      onlyIfUsing: com.google.common.collect.*
```

## Inputs / Outputs

**Input**: groupId/artifactId (+ new coordinates or version, as applicable).
**Output**: every relevant `pom.xml` updated consistently across the reactor.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/manage-maven-dependencies/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.ManageMavenDependencies
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
