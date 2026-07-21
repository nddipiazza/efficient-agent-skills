---
name: rename-package-across-codebase
description: >-
  AST-based skill (java/openrewrite): Rename a package (e.g. moving `com.acme.legacy` to `com.acme.billing.legacy`) and update every class inside it plus every external reference to those classes.
---
# Rename / move an entire package

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Rename a package (e.g. moving `com.acme.legacy` to `com.acme.billing.legacy`) and update every class inside it plus every external reference to those classes.

## Why AST > LLM tokens

This is the class-rename problem multiplied across every type in the package — doing it by hand via search/replace is exactly the kind of large, repetitive, error-prone task LLM token budgets are wasted on.

## AST approach

Recipe class: [`org.openrewrite.java.ChangePackage`](https://github.com/openrewrite/rewrite)

Applies ChangeType semantics to every class within the source package, keeping the whole codebase in a compilable state after the move.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.RenamePackageAcrossCodebase
displayName: "Rename / move an entire package"
description: >-
  Rename a package (e.g. moving `com.acme.legacy` to `com.acme.billing.legacy`) and update every class inside it plus every external reference to those classes.
recipeList:
  - org.openrewrite.java.ChangePackage:
      oldPackageName: com.acme.legacy
      newPackageName: com.acme.billing.legacy
```

## Inputs / Outputs

**Input**: old and new package names.
**Output**: package directory move + all references (imports, FQNs, javadoc) rewritten.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/rename-package-across-codebase/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.RenamePackageAcrossCodebase
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
