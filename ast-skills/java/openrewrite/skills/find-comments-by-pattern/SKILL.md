---
name: find-comments-by-pattern
description: >-
  AST-based skill (java/openrewrite): Find every `TODO`/`FIXME`/custom-tag comment in the codebase, together with the declaration it's attached to (which class/method it sits inside), not just the raw line of text.
---
# Find TODO/FIXME (or any) comments with structural context

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find every `TODO`/`FIXME`/custom-tag comment in the codebase, together with the declaration it's attached to (which class/method it sits inside), not just the raw line of text.

## Why AST > LLM tokens

A plain grep for `TODO` returns bare lines with no idea which class/method/statement they annotate, forcing an LLM to open the surrounding file and manually figure out the enclosing scope; the AST already knows the exact node the comment is attached to.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindComments`](https://github.com/openrewrite/rewrite)

Matches comment text by pattern and reports the AST node the comment is attached to, giving structural context (enclosing method/class) for free.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindCommentsByPattern
displayName: "Find TODO/FIXME (or any) comments with structural context"
description: >-
  Find every `TODO`/`FIXME`/custom-tag comment in the codebase, together with the declaration it's attached to (which class/method it sits inside), not just the raw line of text.
recipeList:
  - org.openrewrite.java.search.FindComments:
      patterns:
        - "TODO|FIXME"
```

## Inputs / Outputs

**Input**: regex pattern for comment text.
**Output**: list of `{file, line, enclosingDeclaration, commentText}`.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-comments-by-pattern/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindCommentsByPattern
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
