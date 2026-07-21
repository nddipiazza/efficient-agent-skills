---
name: find-unused-imports
description: >-
  AST-based skill (python/libcst): List every imported name that is never referenced elsewhere in the module, so dead imports can be cleaned up - and optionally delete them automatically.
---
# Find (and optionally remove) unused imports

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_unused_imports.py`](../../src/ast_skills_libcst/find_unused_imports.py), [`test_find_unused_imports.py`](../../tests/test_find_unused_imports.py).

## Problem

List every imported name that is never referenced elsewhere in the module, so dead
imports can be cleaned up - and optionally delete them automatically.

## Why AST > LLM tokens

Determining whether an import is used requires counting real references anywhere in the
module, not just the next few lines - an LLM doing this by eye across a large file is slow
and error-prone. LibCST's `ScopeProvider` exposes each import's `Assignment.references`
directly, so unused bindings are identified exactly, in one pass.

## AST approach

Module: [`src/ast_skills_libcst/find_unused_imports.py`](../../src/ast_skills_libcst/find_unused_imports.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_unused_imports(source) / remove_unused_imports(source)`
**Output**: either the list of unused imported names, or (via `remove_unused_imports`) the module
source with unused imports/aliases removed.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_unused_imports.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_unused_imports import find_unused_imports

with open("target_file.py") as f:
    source = f.read()

print(find_unused_imports(source, ...))  # positional args per the entry point above
```
