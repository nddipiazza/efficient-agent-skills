---
name: find-imports-of-module
description: >-
  AST-based skill (python/libcst): Find every `import`/`from ... import ...` statement that references a given module (including submodules under it), and what local name(s) it's bound to - e.g. before removing a dependency or auditing usage of a large library.
---
# Find every import of a specific module

**Status:** `implemented` - LibCST codemod with pytest tests: [`find_imports_of_module.py`](../../src/ast_skills_libcst/find_imports_of_module.py), [`test_find_imports_of_module.py`](../../tests/test_find_imports_of_module.py).

## Problem

Find every `import`/`from ... import ...` statement that references a given module
(including submodules under it), and what local name(s) it's bound to - e.g. before removing
a dependency or auditing usage of a large library.

## Why AST > LLM tokens

Text search for the module name also matches unrelated substrings and can't tell you
what alias an import was bound to (`import numpy as np`). LibCST resolves `Import`/
`ImportFrom` nodes directly and exposes the bound local names, including star imports.

## AST approach

Module: [`src/ast_skills_libcst/find_imports_of_module.py`](../../src/ast_skills_libcst/find_imports_of_module.py)

Parses the file into a LibCST Concrete Syntax Tree (CST) - which, unlike Python's built-in
`ast` module, preserves all original formatting, whitespace, and comments exactly - and walks
or transforms only the relevant node types, using LibCST's metadata providers
(`PositionProvider`, `ScopeProvider`) where line numbers or scope-correct binding resolution are
needed.

## Inputs / Outputs

**Entry point**: `find_imports_of_module(source, module_name)`
**Output**: a list of `ImportSite(line, bound_names)` for every matching import statement.

## How to run

From `python/libcst/`:

```bash
python3 -m pytest tests/test_find_imports_of_module.py -v
```

Or, interactively against any source string:

```python
from ast_skills_libcst.find_imports_of_module import find_imports_of_module

with open("target_file.py") as f:
    source = f.read()

print(find_imports_of_module(source, ...))  # positional args per the entry point above
```
