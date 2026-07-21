---
name: list-public-api-surface
description: >-
  AST-based skill (java/openrewrite): Enumerate every class, method, and field that is actually part of a module's public API — i.e. reachable from outside its package — as a first step before a breaking-change review, a documentation pass, or deciding what a consuming team is allowed to depend on.
---
# List the public API surface of a module

**Status:** `implemented` — custom recipe with unit tests: [`ListPublicApiSurface.java`](../../src/main/java/dev/nddipiazza/astskills/ListPublicApiSurface.java), [`ListPublicApiSurfaceTest.java`](../../src/test/java/dev/nddipiazza/astskills/ListPublicApiSurfaceTest.java).

## Problem

Enumerate every class, method, and field that is actually part of a module's public API — i.e.
reachable from outside its package — as a first step before a breaking-change review, a
documentation pass, or deciding what a consuming team is allowed to depend on.

## Why AST > LLM tokens

Determining "is this member really public API" isn't just reading the `public` keyword on the
member: an LLM also has to check whether the *enclosing class* is itself public (a `public` method
on a package-private class isn't reachable from outside the package), and remember that interface
members are implicitly `public` even with no modifier written. Doing this correctly, member by
member, across every file in a module by reading raw text is slow and error prone; a type-attributed
AST already carries the resolved modifiers and enclosing-class relationship needed to answer it in
one pass.

## AST approach

Custom recipe: [`dev.nddipiazza.astskills.ListPublicApiSurface`](../../src/main/java/dev/nddipiazza/astskills/ListPublicApiSurface.java)

A `JavaIsoVisitor` that:
- marks every top-level `public` class/interface,
- marks every method that is `public`, or declared on an interface (implicitly public),
- marks every field that is `public` (directly in the class body, not a local variable), or
  declared on an interface (implicitly `public static final`),

using `SearchResult.found(...)` markers so the result is a structured list rather than modified
source.

## Inputs / Outputs

**Input**: none (run against a module's source set).
**Output**: one search-result marker per public-API declaration, with a short description of what
kind of member it is — directly consumable as a JSON/CSV export via the OpenRewrite `run` result,
no LLM reading required.

## How to run

From `java/openrewrite/`:

```bash
mvn test -Dtest=ListPublicApiSurfaceTest
```

Or, against an arbitrary target project once packaged:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=dev.nddipiazza.astskills:ast-skills-openrewrite:0.1.0-SNAPSHOT \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.ListPublicApiSurface \
    -f /path/to/target/project/pom.xml
```
