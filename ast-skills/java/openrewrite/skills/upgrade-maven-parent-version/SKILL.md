---
name: upgrade-maven-parent-version
description: >-
  AST-based skill (java/openrewrite): Bump the `<parent>` version (e.g. `spring-boot-starter-parent`) across every module that inherits from it, honoring semver selectors and optionally only touching parents external to the current repository.
---
# Upgrade a Maven parent POM version

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Bump the `<parent>` version (e.g. `spring-boot-starter-parent`) across every module that inherits from it, honoring semver selectors and optionally only touching parents external to the current repository.

## Why AST > LLM tokens

In a multi-module reactor, only some modules directly declare the parent being upgraded; naively grepping for the old version string risks changing an unrelated coordinate that happens to share the same version number, or missing a nested module several levels deep.

## AST approach

Recipe class: [`org.openrewrite.maven.UpgradeParentVersion`](https://github.com/openrewrite/rewrite)

Resolves the actual `<parent>` GAV for every module in the reactor and updates only those that match the given groupId/artifactId, using the same semver-selector logic as `UpgradeDependencyVersion`.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.UpgradeMavenParentVersion
displayName: "Upgrade a Maven parent POM version"
description: >-
  Bump the `<parent>` version (e.g. `spring-boot-starter-parent`) across every module that inherits from it, honoring semver selectors and optionally only touching parents external to the current repository.
recipeList:
  - org.openrewrite.maven.UpgradeParentVersion:
      groupId: org.springframework.boot
      artifactId: spring-boot-starter-parent
      newVersion: 3.4.x
```

## Inputs / Outputs

**Input**: parent groupId/artifactId + version selector.
**Output**: every module's `<parent>` version updated consistently.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/upgrade-maven-parent-version/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.UpgradeMavenParentVersion
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
