---
name: find-function-calls
description: >-
  AST-based skill (python/libcst): Enumerate every call site of a given function name across a codebase - a routine first step before renaming a function, changing its signature, or assessing the blast radius of a behavior change.
---
# Find every call to a specific function

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_function_calls.py`](../../src/ast_skills_libcst/find_function_calls.py), [`test_find_function_calls.py`](../../tests/test_find_function_calls.py).

## Problem

Enumerate every call site of a given function name across a codebase - a routine
first step before renaming a function, changing its signature, or assessing the blast radius
of a behavior change.

## Why AST > LLM tokens

Grepping for the function name as text also matches string literals, comments, keyword
arguments, and any other identifier that happens to share the spelling. An LLM reading grep
output has to filter every false positive by re-reading context; LibCST's parsed CST already
distinguishes a `Call` whose `func` is that specific bare `Name` from every other occurrence.

## AST approach

Module: [`src/ast_skills_libcst/find_function_calls.py`](../../src/ast_skills_libcst/find_function_calls.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_function_calls(source, function_name)`
**Output**: a list of `CallSite(line, column)` for every matching call.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_function_calls.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_function_calls import find_function_calls

with open("target_file.py") as f:
    source = f.read()

print(find_function_calls(source, ...))  # positional args per the entry point above
```
