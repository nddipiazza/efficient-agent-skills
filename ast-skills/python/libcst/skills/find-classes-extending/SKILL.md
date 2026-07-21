---
name: find-classes-extending
description: >-
  AST-based skill (python/libcst): Find every class definition whose base list includes a given name (bare or dotted), as a precursor to a framework migration or an audit of a base class's usage.
---
# Find classes extending a specific base class

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_classes_extending.py`](../../src/ast_skills_libcst/find_classes_extending.py), [`test_find_classes_extending.py`](../../tests/test_find_classes_extending.py).

## Problem

Find every class definition whose base list includes a given name (bare or dotted),
as a precursor to a framework migration or an audit of a base class's usage.

## Why AST > LLM tokens

A text search for "(BaseName" breaks on multiple inheritance, keyword arguments in the
base list (`metaclass=...`), and dotted bases (`myapp.Base`). LibCST resolves each entry in
`ClassDef.bases` directly, matching bare names and the final attribute of dotted names.

## AST approach

Module: [`src/ast_skills_libcst/find_classes_extending.py`](../../src/ast_skills_libcst/find_classes_extending.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_classes_extending(source, base_name)`
**Output**: a list of `ClassSite(line, class_name)` for every matching class definition.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_classes_extending.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_classes_extending import find_classes_extending

with open("target_file.py") as f:
    source = f.read()

print(find_classes_extending(source, ...))  # positional args per the entry point above
```
