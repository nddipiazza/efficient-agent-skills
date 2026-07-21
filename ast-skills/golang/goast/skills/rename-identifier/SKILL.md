---
name: rename-identifier
description: >-
  AST-based skill (golang/goast): Rename a package-level function, var, const, or type, updating its declaration and every real reference, without touching an unrelated local variable or parameter in a different scope that happens to share the same spelling.
---
# Rename an identifier across a file

**Status:** `implemented` - go/ast based function with Go tests: [`rename_identifier.go`](../../pkg/astskills/rename_identifier.go), [`rename_identifier_test.go`](../../pkg/astskills/rename_identifier_test.go).

## Problem

Rename a package-level function, var, const, or type, updating its declaration and every
real reference, without touching an unrelated local variable or parameter in a different scope
that happens to share the same spelling.

## Why AST > LLM tokens

A text find/replace cannot distinguish the package-level `oldName` from a same-named local
variable that shadows it inside some function. This rewrite resolves each `*ast.Ident`'s
`Obj` (go/ast's built-in per-file object resolution) and only renames identifiers that resolve
back to the package-scope declaration, using `golang.org/x/tools/go/ast/astutil.Apply` to walk
and mutate the tree, then `go/format` to print it back out with correct gofmt-style spacing.

## AST approach

Function: [`pkg/astskills/rename_identifier.go`](../../pkg/astskills/rename_identifier.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.RenameIdentifier(src, oldName, newName string) (string, error)`
**Output**: the file source with every reference to the package-scope declaration renamed.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.RenameIdentifier(src, ...)
```
