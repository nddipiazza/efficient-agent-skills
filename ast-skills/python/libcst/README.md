# python / libcst

AST skills for Python built on [LibCST](https://libcst.readthedocs.io/), Instagram's
Concrete Syntax Tree library. Unlike Python's built-in `ast` module, LibCST preserves every
byte of formatting, whitespace, and comments, so codemods round-trip losslessly — and its
metadata providers (`ScopeProvider`, `PositionProvider`) give scope-correct binding resolution
and exact source positions, so these skills answer structural questions exactly, without an
LLM reading and reasoning over raw source text.

## The skills

| Skill | Status | Module |
|---|---|---|
| [Find every call to a specific function](skills/find-function-calls) | implemented | [`find_function_calls.py`](src/ast_skills_libcst/find_function_calls.py) |
| [Find every import of a specific module](skills/find-imports-of-module) | implemented | [`find_imports_of_module.py`](src/ast_skills_libcst/find_imports_of_module.py) |
| [Rename an identifier across a module](skills/rename-identifier) | implemented | [`rename_identifier.py`](src/ast_skills_libcst/rename_identifier.py) |
| [Find (and optionally remove) unused imports](skills/find-unused-imports) | implemented | [`find_unused_imports.py`](src/ast_skills_libcst/find_unused_imports.py) |
| [Find TODO/FIXME comments](skills/find-todo-comments) | implemented | [`find_todo_comments.py`](src/ast_skills_libcst/find_todo_comments.py) |
| [Find bare/empty except clauses](skills/find-bare-except) | implemented | [`find_bare_except.py`](src/ast_skills_libcst/find_bare_except.py) |
| [Find classes extending a specific base class](skills/find-classes-extending) | implemented | [`find_classes_extending.py`](src/ast_skills_libcst/find_classes_extending.py) |
| [Find mutable default arguments](skills/find-mutable-default-arguments) | implemented | [`find_mutable_default_arguments.py`](src/ast_skills_libcst/find_mutable_default_arguments.py) |

All skills in this module are "implemented" — LibCST doesn't ship a large catalog of pre-built
recipes analogous to OpenRewrite's, so every skill here is bespoke codemod code with its own
pytest test suite. New skills are added as more useful LibCST-based operations are catalogued —
the list above is not a fixed/final count.

## Project layout

```
libcst/
├── pyproject.toml
├── skills/<slug>/
│   └── SKILL.md                     <- problem / why-AST / how to run
├── src/ast_skills_libcst/
│   └── <slug>.py                    <- the codemod / analysis function
└── tests/
    ├── conftest.py
    └── test_<slug>.py               <- pytest test
```

## Building & testing

```bash
cd python/libcst
python3 -m pip install --user -e ".[dev]"
python3 -m pytest tests/ -v
```

## Running a skill against a real project

```python
from ast_skills_libcst.find_function_calls import find_function_calls

with open("target_file.py") as f:
    source = f.read()

for site in find_function_calls(source, "do_thing"):
    print(site)
```

Transforms that rewrite source (e.g. `remove_unused_imports`, `rename_identifier`) return the
new source string, which the caller is responsible for writing back to disk.
