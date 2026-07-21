---
name: reorder-and-clean-imports
description: >-
  AST-based skill (java/openrewrite): Normalize import ordering/grouping across a codebase to a single consistent style (e.g. IntelliJ default, or a custom layout), optionally in the same pass as removing unused imports.
---
# Reorder imports to a consistent style (and optionally drop unused ones)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Normalize import ordering/grouping across a codebase to a single consistent style (e.g. IntelliJ default, or a custom layout), optionally in the same pass as removing unused imports.

## Why AST > LLM tokens

Import ordering conventions (blank-line grouping, star-import thresholds, static-import placement) are structural rules about a list of statements, not textual patterns — getting them right via text manipulation means re-deriving the whole ordering algorithm by hand for every file.

## AST approach

Recipe class: [`org.openrewrite.java.OrderImports`](https://github.com/openrewrite/rewrite)

Applies a configurable `ImportLayoutStyle` (defaults to IntelliJ's) to group and order every compilation unit's imports, with an option to remove unused imports in the same pass.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.ReorderAndCleanImports
displayName: "Reorder imports to a consistent style (and optionally drop unused ones)"
description: >-
  Normalize import ordering/grouping across a codebase to a single consistent style (e.g. IntelliJ default, or a custom layout), optionally in the same pass as removing unused imports.
recipeList:
  - org.openrewrite.java.OrderImports:
      removeUnused: true
```

## Inputs / Outputs

**Input**: optional custom import layout style (YAML), and a `removeUnused` flag.
**Output**: every file's imports reordered/grouped consistently.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/reorder-and-clean-imports/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.ReorderAndCleanImports
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
