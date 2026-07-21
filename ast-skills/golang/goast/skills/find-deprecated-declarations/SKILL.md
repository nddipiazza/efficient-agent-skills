---
name: find-deprecated-declarations
description: >-
  AST-based skill (golang/goast): Find every top-level declaration whose doc comment follows Go's 'Deprecated: ...' convention (as used by `staticcheck`/`go vet`), and extract the reason text, for auditing deprecated-API usage before a migration.
---
# Find deprecated declarations

**Status:** `implemented` - go/ast based function with Go tests: [`find_deprecated_declarations.go`](../../pkg/astskills/find_deprecated_declarations.go), [`find_deprecated_declarations_test.go`](../../pkg/astskills/find_deprecated_declarations_test.go).

## Problem

Find every top-level declaration whose doc comment follows Go's "Deprecated: ..."
convention (as used by `staticcheck`/`go vet`), and extract the reason text, for auditing
deprecated-API usage before a migration.

## Why AST > LLM tokens

A text grep for "Deprecated" can't reliably associate the marker with the specific
declaration it documents, nor cleanly extract the reason text that follows. `go/ast` resolves
each declaration's `Doc` comment group directly and checks its paragraphs structurally per the
Go convention.

## AST approach

Function: [`pkg/astskills/find_deprecated_declarations.go`](../../pkg/astskills/find_deprecated_declarations.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindDeprecatedDeclarations(src string) ([]DeprecatedSite, error)`
**Output**: a slice of `DeprecatedSite{Line, Name, Reason}` for every deprecated declaration found.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindDeprecatedDeclarations(src, ...)
```
