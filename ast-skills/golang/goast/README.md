# golang / goast

AST skills for Go built on the standard library's `go/ast`, `go/parser`, and `go/format`
packages, plus `golang.org/x/tools/go/ast/astutil` for tree-rewriting helpers. Go's own
compiler toolchain packages already parse source into a full AST with per-file object
resolution (`ast.Object`), so these skills answer structural questions exactly, without an LLM
reading and reasoning over raw source text.

## The skills

| Skill | Status | Function |
|---|---|---|
| [Find every call to a specific function](skills/find-function-calls) | implemented | [`find_function_calls.go`](pkg/astskills/find_function_calls.go) |
| [Find every import of a specific package](skills/find-imports-of-package) | implemented | [`find_imports_of_package.go`](pkg/astskills/find_imports_of_package.go) |
| [Rename an identifier across a file](skills/rename-identifier) | implemented | [`rename_identifier.go`](pkg/astskills/rename_identifier.go) |
| [Find unused imports](skills/find-unused-imports) | implemented | [`find_unused_imports.go`](pkg/astskills/find_unused_imports.go) |
| [Find TODO/FIXME comments](skills/find-todo-comments) | implemented | [`find_todo_comments.go`](pkg/astskills/find_todo_comments.go) |
| [Find empty error checks](skills/find-empty-error-checks) | implemented | [`find_empty_error_checks.go`](pkg/astskills/find_empty_error_checks.go) |
| [Find structs embedding a specific type](skills/find-structs-embedding) | implemented | [`find_structs_embedding.go`](pkg/astskills/find_structs_embedding.go) |
| [List a package's exported API surface](skills/list-exported-api-surface) | implemented | [`list_exported_api_surface.go`](pkg/astskills/list_exported_api_surface.go) |
| [Find deprecated declarations](skills/find-deprecated-declarations) | implemented | [`find_deprecated_declarations.go`](pkg/astskills/find_deprecated_declarations.go) |

All skills in this module are "implemented" — there's no pre-built recipe catalog analogous to
OpenRewrite's for Go, so every skill here is a bespoke function over `go/ast` with its own Go
test file. New skills are added as more useful `go/ast`-based operations are catalogued — the
list above is not a fixed/final count.

## Project layout

```
goast/
├── go.mod
├── skills/<slug>/
│   └── SKILL.md                       <- problem / why-AST / how to run
└── pkg/astskills/
    ├── <slug>.go                      <- the analysis / rewrite function
    └── <slug>_test.go                 <- Go test
```

## Building & testing

```bash
cd golang/goast
go test ./... -v
go vet ./...
```

## Running a skill against a real project

```go
package main

import (
    "fmt"
    "os"

    "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"
)

func main() {
    src, _ := os.ReadFile("target_file.go")
    sites, err := astskills.FindFunctionCalls(string(src), "doThing")
    if err != nil {
        panic(err)
    }
    fmt.Println(sites)
}
```

Rewrite-style skills (e.g. `RenameIdentifier`) return the new source as a string, which the
caller is responsible for writing back to disk.
