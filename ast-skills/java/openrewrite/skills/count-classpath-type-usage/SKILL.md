---
name: count-classpath-type-usage
description: >-
  AST-based skill (java/openrewrite): Get an objective count of how many types are on the classpath for each source set (main, test, etc.) in a project, as a first step in auditing dependency bloat or comparing before/after a dependency change.
---
# Measure classpath size per source set (dependency footprint audit)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Get an objective count of how many types are on the classpath for each source set (main, test, etc.) in a project, as a first step in auditing dependency bloat or comparing before/after a dependency change.

## Why AST > LLM tokens

An LLM can't reliably estimate 'how big is this dependency footprint' from reading build files alone — the real number of resolvable types depends on transitive dependency resolution, which only a build-aware AST/classpath model actually knows.

## AST approach

Recipe class: [`org.openrewrite.java.search.ClasspathTypeCounts`](https://github.com/openrewrite/rewrite)

Emits one data-table row per project/source-set pair with the number of types available on that source set's resolved classpath.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.CountClasspathTypeUsage
displayName: "Measure classpath size per source set (dependency footprint audit)"
description: >-
  Get an objective count of how many types are on the classpath for each source set (main, test, etc.) in a project, as a first step in auditing dependency bloat or comparing before/after a dependency change.
recipeList:
  - org.openrewrite.java.search.ClasspathTypeCounts
```

## Inputs / Outputs

**Input**: none.
**Output**: a data table of `{project, sourceSet, typeCount}` rows.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/count-classpath-type-usage/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.CountClasspathTypeUsage
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
