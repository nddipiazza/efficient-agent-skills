---
name: find-mutable-default-arguments
description: >-
  AST-based skill (python/libcst): Find every function/method parameter whose default value is a mutable literal or constructor call (`[]`, `{}`, `set()`, `list()`, `dict()`) - defaults that are evaluated once at def-time and then shared across every call that doesn't override them.
---
# Find mutable default arguments (a classic Python footgun)

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_mutable_default_arguments.py`](../../src/ast_skills_libcst/find_mutable_default_arguments.py), [`test_find_mutable_default_arguments.py`](../../tests/test_find_mutable_default_arguments.py).

## Problem

Find every function/method parameter whose default value is a mutable literal or
constructor call (`[]`, `{}`, `set()`, `list()`, `dict()`) - defaults that are evaluated once
at def-time and then shared across every call that doesn't override them.

## Why AST > LLM tokens

Recognizing every literal/constructor spelling of "empty mutable" by eye across every
function signature in a file is tedious and easy to miss. LibCST inspects each parameter's
`default` expression node directly and checks its shape (`List`/`Dict`/`Set` literal, or a
call to `list`/`dict`/`set`).

## AST approach

Module: [`src/ast_skills_libcst/find_mutable_default_arguments.py`](../../src/ast_skills_libcst/find_mutable_default_arguments.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_mutable_default_arguments(source)`
**Output**: a list of `MutableDefaultSite(line, function_name, parameter_name)`.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_mutable_default_arguments.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_mutable_default_arguments import find_mutable_default_arguments

with open("target_file.py") as f:
    source = f.read()

print(find_mutable_default_arguments(source, ...))  # positional args per the entry point above
```
