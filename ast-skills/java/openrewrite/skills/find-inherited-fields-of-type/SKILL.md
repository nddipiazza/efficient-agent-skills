---
name: find-inherited-fields-of-type
description: >-
  AST-based skill (java/openrewrite): Find every class that has access to a non-private field of a given type (e.g. `org.slf4j.Logger`) purely through inheritance, i.e. the field is declared on a superclass, not directly on the class itself. This complements [find-fields-of-type](../find-fields-of-type/SKILL.md), which only finds fields declared directly in the class being searched and misses fields made available through the superclass chain.
---
# Find classes that inherit a field of a given type

**Status:** `implemented` — custom recipe with unit tests: [`FindInheritedFieldsOfType.java`](../../src/main/java/dev/nddipiazza/astskills/FindInheritedFieldsOfType.java), [`FindInheritedFieldsOfTypeTest.java`](../../src/test/java/dev/nddipiazza/astskills/FindInheritedFieldsOfTypeTest.java).

## Problem

Find every class that has access to a non-private field of a given type (e.g. `org.slf4j.Logger`)
purely through inheritance, i.e. the field is declared on a superclass, not directly on the class
itself. This complements [find-fields-of-type](../find-fields-of-type/SKILL.md), which only finds fields
declared directly in the class being searched and misses fields made available through the
superclass chain.

## Why AST > LLM tokens

Answering "does this class have a field of type X" correctly requires walking the *entire*
superclass chain — not just the class's own body — and resolving each candidate field's declared
type against X, including cases where the field type is a subtype of X rather than X itself. Doing
this by reading source text means an LLM has to open every superclass file in the chain, track
visibility (private superclass fields don't count), and reason about type assignability by eye.
A type-attributed AST already has the full inheritance chain resolved and the field types attached,
so this is a mechanical, exact walk instead of a judgment call.

## AST approach

Custom recipe: [`dev.nddipiazza.astskills.FindInheritedFieldsOfType`](../../src/main/java/dev/nddipiazza/astskills/FindInheritedFieldsOfType.java)

Wraps the upstream utility `org.openrewrite.java.search.FindInheritedFields.find(J, String)` (a
static helper, not a runnable `Recipe`, so it can't be referenced directly from declarative YAML).
Takes a `fullyQualifiedFieldTypeName` option; for each class declaration, calls the helper and, if
it returns any inherited fields whose type is assignable to that name, marks the class with a
`SearchResult` listing the inherited field names.

## Inputs / Outputs

**Input**: `fullyQualifiedFieldTypeName` — the fully-qualified type name to search for (e.g.
`org.slf4j.Logger`).
**Output**: one search-result marker per class declaration that inherits a matching field, listing
the inherited field name(s).

## How to run

From `java/openrewrite/`:

```bash
mvn test -Dtest=FindInheritedFieldsOfTypeTest
```

Or, against an arbitrary target project once packaged:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.recipeArtifactCoordinates=dev.nddipiazza.astskills:ast-skills-openrewrite:0.1.0-SNAPSHOT \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.FindInheritedFieldsOfType \
    -Drewrite.activeRecipes.dev.nddipiazza.astskills.FindInheritedFieldsOfType.fullyQualifiedFieldTypeName=org.slf4j.Logger \
    -f /path/to/target/project/pom.xml
```
