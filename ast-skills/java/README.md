# Java

Toolchains available for AST-based skills on Java codebases:

| Toolchain | Description |
|---|---|
| [openrewrite](openrewrite) | Uses the [OpenRewrite](https://docs.openrewrite.org/) LST (Lossless Semantic Tree) + recipe engine to search and refactor Java, Maven and Gradle projects without an LLM reading source. |

OpenRewrite is a strong fit for the first toolchain because it already ships a large library of
production-grade, type-attributed recipes (`rewrite-java`, `rewrite-maven`, `rewrite-gradle`,
`rewrite-static-analysis`) that can answer most "find X" / "rename X" / "is this deprecated"
questions declaratively, with a handful of custom recipes covering the rest (comment scanning,
public API surface extraction, etc).
