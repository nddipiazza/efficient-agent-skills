package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
)

// EmptyErrorCheckSite is a single `if err != nil { }` (or `!= nil` against any identifier) block
// with no statements in its body, found by FindEmptyErrorChecks.
type EmptyErrorCheckSite struct {
	Line   int
	ErrVar string
}

// FindEmptyErrorChecks finds every `if <ident> != nil { }` statement whose body contains no
// statements - i.e. an error (or any nil-checked value) that is checked but then silently
// ignored - the Go analog of the Java "find-empty-catch-blocks" skill. Unlike a text search for
// "!= nil {}", this correctly matches regardless of whitespace, brace placement, or a
// comment-only body (a body with only a comment still has zero statements and is still
// flagged).
func FindEmptyErrorChecks(src string) ([]EmptyErrorCheckSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var results []EmptyErrorCheckSite
	ast.Inspect(file, func(n ast.Node) bool {
		ifStmt, ok := n.(*ast.IfStmt)
		if !ok {
			return true
		}
		binExpr, ok := ifStmt.Cond.(*ast.BinaryExpr)
		if !ok || binExpr.Op != token.NEQ {
			return true
		}
		if _, ok := binExpr.Y.(*ast.Ident); !ok || binExpr.Y.(*ast.Ident).Name != "nil" {
			return true
		}
		ident, ok := binExpr.X.(*ast.Ident)
		if !ok {
			return true
		}
		if len(ifStmt.Body.List) == 0 {
			pos := fset.Position(ifStmt.Pos())
			results = append(results, EmptyErrorCheckSite{Line: pos.Line, ErrVar: ident.Name})
		}
		return true
	})
	return results, nil
}
