# Python

Toolchains available for AST-based skills on Python codebases:

| Toolchain | Description |
|---|---|
| [libcst](libcst) | Uses Instagram's [LibCST](https://libcst.readthedocs.io/) Concrete Syntax Tree library to search and refactor Python source, with lossless formatting preservation, without an LLM reading it. |

LibCST is a strong fit because — unlike Python's built-in `ast` module — it preserves every
byte of original formatting, whitespace, and comments, and its metadata providers give
scope-correct binding resolution and exact source positions, so common "find X" / "rename X" /
"remove unused X" tasks can be expressed as small, precise, testable codemods.
