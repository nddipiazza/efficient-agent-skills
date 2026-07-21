---
name: find-structs-embedding
description: >-
  AST-based skill (golang/goast): Find every struct type declaration that embeds a given type (directly, as a pointer, or via a package-qualified name) - Go's analog of 'is-a' composition, used in place of class inheritance. A precursor to auditing a type's usage or planning a refactor around it.
---
# Find structs embedding a specific type

**Status:** `implemented` - go/ast based function with Go tests: [`find_structs_embedding.go`](../../pkg/astskills/find_structs_embedding.go), [`find_structs_embedding_test.go`](../../pkg/astskills/find_structs_embedding_test.go).

## Problem

Find every struct type declaration that embeds a given type (directly, as a pointer, or
via a package-qualified name) - Go's analog of "is-a" composition, used in place of class
inheritance. A precursor to auditing a type's usage or planning a refactor around it.

## Why AST > LLM tokens

A text search for the type name can't distinguish an embedded field (just the type, no
field name) from a regular named field of the same type. `go/ast` inspects each
`*ast.StructType`'s field list directly and only matches fields with zero `Names` (Go's
syntactic marker for an embedded field).

## AST approach

Function: [`pkg/astskills/find_structs_embedding.go`](../../pkg/astskills/find_structs_embedding.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindStructsEmbedding(src, typeName string) ([]StructSite, error)`
**Output**: a slice of `StructSite{Line, StructName}` for every struct embedding the given type.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindStructsEmbedding(src, ...)
```
