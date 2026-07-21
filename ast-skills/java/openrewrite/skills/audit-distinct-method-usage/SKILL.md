---
name: audit-distinct-method-usage
description: >-
  AST-based skill (java/openrewrite): Before deprecating or changing an API, get one representative call-site sample for every distinct overload/usage pattern of a method across the whole codebase, instead of reading through potentially hundreds of near-identical call sites.
---
# Sample every distinct way a method is called (API usage audit)

**Status:** `declarative` — composed entirely from an existing upstream OpenRewrite recipe; no custom code needed.

## Problem

Before deprecating or changing an API, get one representative call-site sample for every distinct overload/usage pattern of a method across the whole codebase, instead of reading through potentially hundreds of near-identical call sites.

## Why AST > LLM tokens

An LLM auditing API usage by reading every call site burns tokens on near-duplicate call sites that don't add new information; this recipe uses the resolved method type to deduplicate call sites down to one representative sample per distinct signature actually observed.

## AST approach

Recipe class: [`org.openrewrite.java.search.FindDistinctMethods`](https://github.com/openrewrite/rewrite)

Scans for invocations matching a method pattern, groups them by resolved method type, and emits both search-result markers and a data table with one representative call-site sample per distinct signature.

## Example configuration

See [`recipe.yml`](recipe.yml) in this directory:

```yaml
---
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.AuditDistinctMethodUsage
displayName: "Sample every distinct way a method is called (API usage audit)"
description: >-
  Before deprecating or changing an API, get one representative call-site sample for every distinct overload/usage pattern of a method across the whole codebase, instead of reading through potentially hundreds of near-identical call sites.
recipeList:
  - org.openrewrite.java.search.FindDistinctMethods:
      methodPattern: "com.acme.billing.Invoice sendReminder(..)"
      matchOverrides: true
```

## Inputs / Outputs

**Input**: method pattern.
**Output**: a data table of distinct method signatures in use, each with one representative file/line sample.

## How to run

From `java/openrewrite/`:

```bash
mvn -q org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:8.56.1 \
    -Drewrite.configLocation=skills/audit-distinct-method-usage/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.AuditDistinctMethodUsage
```

(Point `-f` at the target project's `pom.xml` to run this against any codebase, not just the fixtures in this repo.)
