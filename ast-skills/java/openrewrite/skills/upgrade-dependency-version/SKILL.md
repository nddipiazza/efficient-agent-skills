---
name: upgrade-dependency-version
description: >-
  AST-based skill (java/openrewrite): Bump a dependency's version in every `pom.xml`/`build.gradle` in a multi-module repo, respecting version ranges and dependency management/BOM sections.
---
# Upgrade a Maven/Gradle dependency version

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Bump a dependency's version in every `pom.xml`/`build.gradle` in a multi-module repo, respecting version ranges and dependency management/BOM sections.

## Why AST > LLM tokens

Multi-module repos can declare the same dependency in several poms with different scoping (managed vs direct, parent vs child); text-replacing a version string risks missing a module or corrupting an unrelated coordinate that shares the version number.

## AST approach

Recipe class: [`org.openrewrite.maven.UpgradeDependencyVersion`](https://github.com/openrewrite/rewrite)

Parses the Maven/Gradle model (not just text) to find every matching `groupId:artifactId` coordinate — direct, managed, or inherited — and bump exactly those, honoring semver ranges.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.UpgradeDependencyVersion
displayName: "Upgrade a Maven/Gradle dependency version"
description: >-
  Bump a dependency's version in every `pom.xml`/`build.gradle` in a multi-module repo, respecting version ranges and dependency management/BOM sections.
recipeList:
  - org.openrewrite.maven.UpgradeDependencyVersion:
      groupId: com.fasterxml.jackson.core
      artifactId: jackson-databind
      newVersion: 2.18.x
```

## Inputs / Outputs

**Input**: groupId, artifactId, version selector.
**Output**: every matching pom/gradle coordinate updated consistently across the whole build.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/upgrade-dependency-version/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.UpgradeDependencyVersion
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
