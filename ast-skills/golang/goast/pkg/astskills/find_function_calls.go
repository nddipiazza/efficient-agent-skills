// Package astskills provides AST-based "skills" for Go source code, built on the standard
// library go/ast, go/parser packages, using golang.org/x/tools/go/ast/astutil where a
// mutating tree-edit helper is needed.
package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
)

// CallSite is a single call expression location found by FindFunctionCalls.
type CallSite struct {
	Line int
	Col  int
}

// FindFunctionCalls finds every call to a bare-name function (e.g. doThing(), not
// obj.doThing() - see FindMethodCalls for member-call sites) in the given Go source, returning
// the line/column of each call site. This is the AST-precise version of grepping for the
// function name, which also matches unrelated occurrences in string literals, comments, and
// unrelated identifiers that merely share the same spelling (e.g. a local variable or struct
// field of the same name).
func FindFunctionCalls(src string, functionName string) ([]CallSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var sites []CallSite
	ast.Inspect(file, func(n ast.Node) bool {
		call, ok := n.(*ast.CallExpr)
		if !ok {
			return true
		}
		ident, ok := call.Fun.(*ast.Ident)
		if !ok || ident.Name != functionName {
			return true
		}
		pos := fset.Position(call.Pos())
		sites = append(sites, CallSite{Line: pos.Line, Col: pos.Column})
		return true
	})
	return sites, nil
}
