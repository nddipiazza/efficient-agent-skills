---
name: find-literals-by-pattern
description: >-
  AST-based skill (java/openrewrite): Find every occurrence of a literal value (e.g. a hardcoded URL, magic number, or credential-shaped string) across the codebase, distinct from identifiers or comments that merely contain the same text.
---
# Find string/numeric literals matching a pattern

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Find every occurrence of a literal value (e.g. a hardcoded URL, magic number, or credential-shaped string) across the codebase, distinct from identifiers or comments that merely contain the same text.

## Why AST > LLM tokens

Grepping a URL or number as plain text also matches occurrences inside comments, unrelated identifiers, or unrelated string literals containing it as a substring; an LLM has to open each hit to confirm it's a real literal expression.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindLiterals`](https://github.com/openrewrite/rewrite)

Operates over actual `J.Literal` AST nodes matched by a Java pattern, so it only reports genuine literal expressions, not comments or unrelated identifiers.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindLiteralsByPattern
displayName: "Find string/numeric literals matching a pattern"
description: >-
  Find every occurrence of a literal value (e.g. a hardcoded URL, magic number, or credential-shaped string) across the codebase, distinct from identifiers or comments that merely contain the same text.
recipeList:
  - org.openrewrite.java.search.FindLiterals:
      pattern: "https://.*\\.internal\\.acme\\.com.*"
```

## Inputs / Outputs

**Input**: regex pattern for the literal value.
**Output**: list of `{file, line, literalValue}` for real literal expressions only.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/find-literals-by-pattern/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindLiteralsByPattern
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
