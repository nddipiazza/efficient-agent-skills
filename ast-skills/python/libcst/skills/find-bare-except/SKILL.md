---
name: find-bare-except
description: >-
  AST-based skill (python/libcst): Find every `except:` clause with no exception type at all, and every except clause of any type whose body does nothing but `pass` - both silently swallow errors. The Python analog of the Java 'find-empty-catch-blocks' skill.
---
# Find bare/empty except clauses (swallowed exceptions)

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_bare_except.py`](../../src/ast_skills_libcst/find_bare_except.py), [`test_find_bare_except.py`](../../tests/test_find_bare_except.py).

## Problem

Find every `except:` clause with no exception type at all, and every except clause of
any type whose body does nothing but `pass` - both silently swallow errors. The Python analog
of the Java "find-empty-catch-blocks" skill.

## Why AST > LLM tokens

A text search for "except:" misses `except Exception: pass` (a different, equally silent
swallow) and can be fooled by whitespace/comment-only bodies. LibCST's `ExceptHandler` node
exposes `.type` (`None` for bare except) and `.body` structurally, so both cases are detected
exactly regardless of formatting.

## AST approach

Module: [`src/ast_skills_libcst/find_bare_except.py`](../../src/ast_skills_libcst/find_bare_except.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_bare_except(source)`
**Output**: a list of `BareExceptSite(line, kind)` where `kind` is `"bare"` or `"empty-body"`.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_bare_except.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_bare_except import find_bare_except

with open("target_file.py") as f:
    source = f.read()

print(find_bare_except(source, ...))  # positional args per the entry point above
```
