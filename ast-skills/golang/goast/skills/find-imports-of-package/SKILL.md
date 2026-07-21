---
name: find-imports-of-package
description: >-
  AST-based skill (golang/goast): Find every import declaration referencing a given import path, and what local name it's bound to in the file (accounting for renamed imports, e.g. `f 'fmt'`) - e.g. before removing a dependency or auditing usage across a package.
---
# Find every import of a specific package

**Status:** `implemented` - go/ast based function with Go tests: [`find_imports_of_package.go`](../../pkg/astskills/find_imports_of_package.go), [`find_imports_of_package_test.go`](../../pkg/astskills/find_imports_of_package_test.go).

## Problem

Find every import declaration referencing a given import path, and what local name it's
bound to in the file (accounting for renamed imports, e.g. `f "fmt"`) - e.g. before removing a
dependency or auditing usage across a package.

## Why AST > LLM tokens

Text search for the import path also matches unrelated substrings and cannot tell you
what local identifier the package is actually bound to. `go/parser`'s `file.Imports` exposes
each `*ast.ImportSpec` with its resolved path and optional alias directly.

## AST approach

Function: [`pkg/astskills/find_imports_of_package.go`](../../pkg/astskills/find_imports_of_package.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindImportsOfPackage(src, importPath string) ([]ImportSite, error)`
**Output**: a slice of `ImportSite{Line, LocalName}` for every matching import.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindImportsOfPackage(src, ...)
```
