# Go

Toolchains available for AST-based skills on Go codebases:

| Toolchain | Description |
|---|---|
| [goast](goast) | Uses the Go standard library's `go/ast`/`go/parser`/`go/format` packages plus `golang.org/x/tools/go/ast/astutil` to search and refactor Go source without an LLM reading it. |

The standard library's own compiler-toolchain packages are a strong fit because they're already
the ground truth for how `gofmt`, `go vet`, and the Go compiler itself parse and understand Go
source — no third-party parser or recipe engine needed, so common "find X" / "rename X" /
"remove unused X" tasks can be expressed as small, precise, testable functions.
