---
name: find-todo-comments
description: >-
  AST-based skill (python/libcst): Find every TODO/FIXME/HACK/XXX marker comment in a module, for triaging tech debt.
---
# Find TODO/FIXME comments

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_todo_comments.py`](../../src/ast_skills_libcst/find_todo_comments.py), [`test_find_todo_comments.py`](../../tests/test_find_todo_comments.py).

## Problem

Find every TODO/FIXME/HACK/XXX marker comment in a module, for triaging tech debt.

## Why AST > LLM tokens

A raw grep for "TODO" cannot distinguish a real comment from the word appearing inside a
string literal or docstring. LibCST's CST walks the comment trivia attached to the tree
directly, so only genuine comments are matched.

## AST approach

Module: [`src/ast_skills_libcst/find_todo_comments.py`](../../src/ast_skills_libcst/find_todo_comments.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_todo_comments(source)`
**Output**: a list of `MarkerComment(line, marker, text)` for every marker comment found.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_todo_comments.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_todo_comments import find_todo_comments

with open("target_file.py") as f:
    source = f.read()

print(find_todo_comments(source, ...))  # positional args per the entry point above
```
