---
name: change-method-access-level
description: >-
  AST-based skill (java/openrewrite): Tighten or loosen a method or field's visibility (e.g. `public` -> `protected`) and verify no code outside the new allowed scope calls it, wherever the change would break compilation.
---
# Change a method/field's access modifier codebase-wide

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Tighten or loosen a method or field's visibility (e.g. `public` -> `protected`) and verify no code outside the new allowed scope calls it, wherever the change would break compilation.

## Why AST > LLM tokens

Determining whether every existing caller remains in scope after a visibility change requires knowing each caller's package/class, not just text-matching the declaration line.

## AST approach

Recipe class: [`org.openrewrite.java.ChangeMethodAccessLevel`](https://github.com/openrewrite/rewrite)

Changes the modifier on the resolved declaration and (via other search skills in this repo) can be combined with FindMethods to verify no now-out-of-scope caller remains.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.ChangeMethodAccessLevel
displayName: "Change a method/field's access modifier codebase-wide"
description: >-
  Tighten or loosen a method or field's visibility (e.g. `public` -> `protected`) and verify no code outside the new allowed scope calls it, wherever the change would break compilation.
recipeList:
  - org.openrewrite.java.ChangeMethodAccessLevel:
      methodPattern: "com.acme.billing.Invoice calculateLateFee(..)"
      newAccessLevel: protected
```

## Inputs / Outputs

**Input**: method pattern + target access level.
**Output**: modifier changed on the declaration; pair with find-method-callers beforehand to audit callers.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/change-method-access-level/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.ChangeMethodAccessLevel
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
