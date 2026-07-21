---
name: find-empty-error-checks
description: >-
  AST-based skill (golang/goast): Find every `if <ident> != nil { }` statement whose body contains no statements - i.e. an error (or any nil-checked value) that is checked but then silently ignored. The Go analog of the Java 'find-empty-catch-blocks' skill.
---
# Find empty error checks (swallowed errors)

**Status:** `implemented` - go/ast based function with Go tests: [`find_empty_error_checks.go`](../../pkg/astskills/find_empty_error_checks.go), [`find_empty_error_checks_test.go`](../../pkg/astskills/find_empty_error_checks_test.go).

## Problem

Find every `if <ident> != nil { }` statement whose body contains no statements - i.e. an
error (or any nil-checked value) that is checked but then silently ignored. The Go analog of
the Java "find-empty-catch-blocks" skill.

## Why AST > LLM tokens

A text search for "!= nil {}" breaks the moment a developer reformats braces onto
separate lines or adds a comment inside the block. `go/ast` inspects the `*ast.IfStmt`'s
`Cond` (a `!=  nil` `*ast.BinaryExpr`) and `Body.List` length directly, so emptiness is
detected structurally regardless of formatting.

## AST approach

Function: [`pkg/astskills/find_empty_error_checks.go`](../../pkg/astskills/find_empty_error_checks.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindEmptyErrorChecks(src string) ([]EmptyErrorCheckSite, error)`
**Output**: a slice of `EmptyErrorCheckSite{Line, ErrVar}` for every empty check found.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindEmptyErrorChecks(src, ...)
```
