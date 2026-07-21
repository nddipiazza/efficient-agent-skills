---
name: rename-class-across-codebase
description: >-
  AST-based skill (java/openrewrite): Rename a class (and/or move it to a new package) and update every reference: imports, fully-qualified usages, javadoc `{@link}` tags, and generic type arguments.
---
# Rename / move a class across the whole codebase

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Rename a class (and/or move it to a new package) and update every reference: imports, fully-qualified usages, javadoc `{@link}` tags, and generic type arguments.

## Why AST > LLM tokens

A find-and-replace on the simple name breaks on unrelated classes sharing that name and misses fully-qualified references; an LLM doing this file-by-file risks missing one call site out of hundreds.

## AST approach

Recipe class: [`org.openrewrite.java.ChangeType`](https://github.com/openrewrite/rewrite)

Rewrites every resolved reference to the old type (imports, fully-qualified names, javadoc links, type parameters) to the new type in a single deterministic pass.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.RenameClassAcrossCodebase
displayName: "Rename / move a class across the whole codebase"
description: >-
  Rename a class (and/or move it to a new package) and update every reference: imports, fully-qualified usages, javadoc `{@link}` tags, and generic type arguments.
recipeList:
  - org.openrewrite.java.ChangeType:
      oldFullyQualifiedTypeName: com.acme.billing.Invoice
      newFullyQualifiedTypeName: com.acme.billing.CustomerInvoice
```

## Inputs / Outputs

**Input**: old and new fully qualified type names.
**Output**: every source file updated consistently; no manual double-checking required.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/rename-class-across-codebase/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.RenameClassAcrossCodebase
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
