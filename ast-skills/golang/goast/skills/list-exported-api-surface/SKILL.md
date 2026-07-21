---
name: list-exported-api-surface
description: >-
  AST-based skill (golang/goast): Enumerate every exported (capitalized-name) top-level func, type, const, var, and method in a file - the Go analog of the Java 'list-public-api-surface' skill - before a breaking-change review or documentation pass.
---
# List a package's exported (public) API surface

**Status:** `implemented` - go/ast based function with Go tests: [`list_exported_api_surface.go`](../../pkg/astskills/list_exported_api_surface.go), [`list_exported_api_surface_test.go`](../../pkg/astskills/list_exported_api_surface_test.go).

## Problem

Enumerate every exported (capitalized-name) top-level func, type, const, var, and method
in a file - the Go analog of the Java "list-public-api-surface" skill - before a
breaking-change review or documentation pass.

## Why AST > LLM tokens

While Go's export rule is a simple naming convention, correctly enumerating every
declaration kind - including methods (independent of their receiver type's exported-ness) and
multi-name var/const blocks (`const A, b, C = 1, 2, 3`) - by reading source text is
inconsistent. `go/ast` walks every `*ast.FuncDecl`/`*ast.GenDecl` and its specs directly,
using `ast.IsExported` for the naming check.

## AST approach

Function: [`pkg/astskills/list_exported_api_surface.go`](../../pkg/astskills/list_exported_api_surface.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.ListExportedAPISurface(src string) ([]ExportedSite, error)`
**Output**: a slice of `ExportedSite{Line, Name, Kind}` for every exported declaration.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.ListExportedAPISurface(src, ...)
```
