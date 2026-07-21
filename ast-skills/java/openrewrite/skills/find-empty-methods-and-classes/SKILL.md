---
name: find-empty-methods-and-classes
description: >-
  AST-based skill (java/openrewrite): Find methods with empty bodies (excluding legitimate single no-arg public constructors) and classes with no members, no supertype, and no annotations — common leftovers from scaffolding or incomplete refactors.
---
# Find empty method bodies and empty classes (likely-scaffolding code)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find methods with empty bodies (excluding legitimate single no-arg public constructors) and classes with no members, no supertype, and no annotations — common leftovers from scaffolding or incomplete refactors.

## Why AST > LLM tokens

Distinguishing a truly empty method/class from one that merely looks short (e.g. a one-line override, a marker interface with a Javadoc-only comment) by reading text requires opening and mentally parsing each declaration; the AST already knows the exact statement/member counts.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindEmptyMethods / org.openrewrite.java.search.FindEmptyClasses`](https://github.com/openrewrite/rewrite)

`FindEmptyMethods` flags methods (and constructors, if there is exactly one trivial public no-arg constructor) with zero statements and no trailing comment in the body. `FindEmptyClasses` flags classes with no members, no annotations, and no `extends`/`implements` clause.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindEmptyMethodsAndClasses
displayName: "Find empty method bodies and empty classes (likely-scaffolding code)"
description: >-
  Find methods with empty bodies (excluding legitimate single no-arg public constructors) and classes with no members, no supertype, and no annotations — common leftovers from scaffolding or incomplete refactors.
recipeList:
  - org.openrewrite.java.search.FindEmptyMethods
  - org.openrewrite.java.search.FindEmptyClasses
```

## Inputs / Outputs

**Input**: none.
**Output**: list of `{file, line}` for empty method bodies and empty classes.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-empty-methods-and-classes/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindEmptyMethodsAndClasses
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
