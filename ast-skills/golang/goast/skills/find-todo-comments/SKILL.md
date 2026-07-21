---
name: find-todo-comments
description: >-
  AST-based skill (golang/goast): Find every TODO/FIXME/HACK/XXX marker comment in a file, for triaging tech debt.
---
# Find TODO/FIXME comments

**Status:** `implemented` - go/ast based function with Go tests: [`find_todo_comments.go`](../../pkg/astskills/find_todo_comments.go), [`find_todo_comments_test.go`](../../pkg/astskills/find_todo_comments_test.go).

## Problem

Find every TODO/FIXME/HACK/XXX marker comment in a file, for triaging tech debt.

## Why AST > LLM tokens

A raw grep for "TODO" cannot distinguish a real comment from the word appearing inside a
string literal. `go/parser`'s comment map (`file.Comments`) walks only genuine comment nodes,
so only real comments are matched.

## AST approach

Function: [`pkg/astskills/find_todo_comments.go`](../../pkg/astskills/find_todo_comments.go)

Parses the file with `go/parser` into an AST (`*ast.File`), walks or transforms only the
relevant node types via `ast.Inspect`/`astutil.Apply`, and (for rewrites) prints the result
back out with `go/format` so output matches standard `gofmt` style.

## Inputs / Outputs

**Entry point**: `astskills.FindTodoComments(src string) ([]MarkerComment, error)`
**Output**: a slice of `MarkerComment{Line, Marker, Text}` for every marker comment found.

## How to run

From `golang/goast/`:

```bash
go test ./pkg/astskills/... -v
```


Or, interactively against any source string:

```go
import "github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"

result, err := astskills.FindTodoComments(src, ...)
```
