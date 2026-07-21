---
name: rename-method-across-codebase
description: >-
  AST-based skill (java/openrewrite): Rename a method and update every call site, override, and method reference (`Type::oldName`).
---
# Rename a method across the codebase

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Rename a method and update every call site, override, and method reference (`Type::oldName`).

## Why AST > LLM tokens

Overloaded methods and unrelated methods with the same name on other types make a blind text replace unsafe; an LLM must otherwise open every call site to verify the receiver's type before renaming.

## AST approach

Recipe class: [`org.openrewrite.java.ChangeMethodName`](https://github.com/openrewrite/rewrite)

Matches the exact resolved method via a MethodMatcher pattern and renames the declaration plus every real call site/override/method-reference, leaving unrelated same-named methods untouched.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.RenameMethodAcrossCodebase
displayName: "Rename a method across the codebase"
description: >-
  Rename a method and update every call site, override, and method reference (`Type::oldName`).
recipeList:
  - org.openrewrite.java.ChangeMethodName:
      methodPattern: "com.acme.billing.Invoice sendReminder(..)"
      newMethodName: sendPaymentReminder
```

## Inputs / Outputs

**Input**: method pattern + new name.
**Output**: declaration, all call sites, overrides, and method references renamed consistently.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/rename-method-across-codebase/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.RenameMethodAcrossCodebase
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
