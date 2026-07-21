---
name: find-function-calls
description: >-
  AST-based skill (golang/goast): Enumerate every call site of a given (bare-name) function across a codebase - a routine first step before renaming a function, changing its signature, or assessing the blast radius of a behavior change.
---
# Find every call to a specific function

**Status:** `implemented` - go/ast based function with Go tests: [`find_function_calls.go`](../../pkg/astskills/find_function_calls.go), [`find_function_calls_test.go`](../../pkg/astskills/find_function_calls_test.go).

## Problem

Enumerate every call site of a given (bare-name) function across a codebase - a routine
first step before renaming a function, changing its signature, or assessing the blast radius
of a behavior change.

## Why AST > LLM tokens

Grepping for the function name as text also matches string literals, comments, struct
field names, and any other identifier that happens to share the spelling. `go/ast` already
distinguishes a `*ast.CallExpr` whose `Fun` is that specific bare `*ast.Ident` from every
other kind of occurrence.

## AST approach

Function: [`pkg/astskills/find_function_calls.go`](../../pkg/astskills/find_function_calls.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindFunctionCalls(src, functionName string) ([]CallSite, error)`
**Output**: a slice of `CallSite{Line, Col}` for every matching call.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindFunctionCalls(src, ...)
```
