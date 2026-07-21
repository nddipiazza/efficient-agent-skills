---
name: list-referenced-types
description: >-
  AST-based skill (java/openrewrite): Given one file, enumerate every distinct fully-qualified type it depends on — field types, method parameter/return types, generic type arguments, casts, thrown exceptions, annotations — for impact analysis ('if I change type X, which files break'), dependency-graph construction, or checking whether a file crosses a module boundary it shouldn't.
---
# List every type a file references

**Status:** `implemented` — custom recipe with unit tests: [`ListReferencedTypes.java`](../../src/main/java/dev/nddipiazza/astskills/ListReferencedTypes.java), [`ListReferencedTypesTest.java`](../../src/test/java/dev/nddipiazza/astskills/ListReferencedTypesTest.java).

## Problem

Given one file, enumerate every distinct fully-qualified type it depends on — field types, method
parameter/return types, generic type arguments, casts, thrown exceptions, annotations — for impact
analysis ("if I change type X, which files break"), dependency-graph construction, or checking
whether a file crosses a module boundary it shouldn't.

## Why AST > LLM tokens

An LLM answering "what types does this file use" from raw text has to mentally resolve every bare
identifier, generic parameter, and import alias to a fully-qualified name, and remember to include
types referenced only implicitly (e.g. through inference, autoboxing, or an inherited generic
bound) — all without missing or double-counting anything. A type-attributed AST already carries
every reference fully resolved to its `JavaType.FullyQualified`; walking the tree once and
collecting the distinct set is exact and deterministic.

## AST approach

Custom recipe: [`dev.nddipiazza.astskills.ListReferencedTypes`](../../src/main/java/dev/nddipiazza/astskills/ListReferencedTypes.java)

Wraps the upstream utility `org.openrewrite.java.search.FindReferencedTypes.find(J)` (a static
helper, not a runnable `Recipe`, so it can't be referenced directly from declarative YAML). For
each compilation unit, this recipe calls that helper and marks the file with a `SearchResult`
listing every distinct fully-qualified type name it references, sorted for stable output.

## Inputs / Outputs

**Input**: none (run against any source set; operates file by file).
**Output**: one search-result marker per compilation unit, containing the sorted, comma-separated
list of every fully-qualified type it references.

## How to run

From `java/openrewrite/`:

```bash
mvn test -Dtest=ListReferencedTypesTest
```

Or, against an arbitrary target project once packaged:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=dev.nddipiazza.astskills:ast-skills-openrewrite:0.1.0-SNAPSHOT \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.ListReferencedTypes \
    -f /path/to/target/project/pom.xml
```
