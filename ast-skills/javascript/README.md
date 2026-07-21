# JavaScript

Toolchains available for AST-based skills on JavaScript/TypeScript codebases:

| Toolchain | Description |
|---|---|
| [jscodeshift](jscodeshift) | Uses Facebook's [jscodeshift](https://github.com/facebook/jscodeshift) codemod toolkit (built on `ast-types` and a Babel-based parser) to search and refactor JavaScript/TypeScript source without an LLM reading it. |

jscodeshift is a strong fit because it's the de-facto standard codemod tool for the JS/TS
ecosystem — it parses source into a full AST and exposes a jQuery-like query API over it, so
common "find X" / "rename X" / "remove unused X" tasks can be expressed as small, precise,
testable transforms.
