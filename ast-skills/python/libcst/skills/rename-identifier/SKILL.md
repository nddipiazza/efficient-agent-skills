---
name: rename-identifier
description: >-
  AST-based skill (python/libcst): Rename a module-level function, class, or variable, updating its declaration and every real reference (including inside nested functions), without touching an unrelated local variable or parameter in a different scope that happens to share the same spelling.
---
# Rename an identifier across a module

**Status:** `implemented` - LibCST codemod with pytest tests: [`rename_identifier.py`](../../src/ast_skills_libcst/rename_identifier.py), [`test_rename_identifier.py`](../../tests/test_rename_identifier.py).

## Problem

Rename a module-level function, class, or variable, updating its declaration and
every real reference (including inside nested functions), without touching an unrelated local
variable or parameter in a different scope that happens to share the same spelling.

## Why AST > LLM tokens

A text find/replace cannot distinguish the module-level `old_name` from a same-named
local variable that shadows it inside some function. LibCST's `ScopeProvider` metadata
resolves the actual binding/assignment each `Name` node refers to, so this rewrite only
renames occurrences that resolve back to the module-level assignment - shadowed locals are
left untouched. Round-trips through LibCST's Concrete Syntax Tree, preserving all original
formatting and comments exactly.

## AST approach

Module: [`src/ast_skills_libcst/rename_identifier.py`](../../src/ast_skills_libcst/rename_identifier.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `rename_identifier(source, old_name, new_name)`
**Output**: the module source with every reference to the module-scope binding renamed.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_rename_identifier.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.rename_identifier import rename_identifier

with open("target_file.py") as f:
    source = f.read()

print(rename_identifier(source, ...))  # positional args per the entry point above
```
