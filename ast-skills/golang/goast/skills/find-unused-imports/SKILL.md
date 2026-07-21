---
name: find-unused-imports
description: >-
  AST-based skill (golang/goast): List every imported package binding that is never referenced (as `pkg.Something`) anywhere else in the file, so dead imports can be identified for cleanup.
---
# Find unused imports

**Status:** `implemented` - go/ast based function with Go tests: [`find_unused_imports.go`](../../pkg/astskills/find_unused_imports.go), [`find_unused_imports_test.go`](../../pkg/astskills/find_unused_imports_test.go).

## Problem

List every imported package binding that is never referenced (as `pkg.Something`)
anywhere else in the file, so dead imports can be identified for cleanup.

## Why AST > LLM tokens

Determining whether an import is used requires counting real `pkg.X` selector references
anywhere in the file, not just nearby lines - and blank/dot imports must be excluded since
they exist purely for side effects. `go/ast` resolves every `*ast.SelectorExpr` directly, so
usage is counted exactly per import binding.

## AST approach

Function: [`pkg/astskills/find_unused_imports.go`](../../pkg/astskills/find_unused_imports.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindUnusedImports(src string) ([]string, error)`
**Output**: a slice of unused local import binding names.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindUnusedImports(src, ...)
```
