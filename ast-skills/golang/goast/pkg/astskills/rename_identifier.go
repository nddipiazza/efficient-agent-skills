package astskills

import (
	"bytes"
	"go/ast"
	"go/format"
	"go/parser"
	"go/token"

	"golang.org/x/tools/go/ast/astutil"
)

// RenameIdentifier renames every reference to a package-level identifier (func, var, const, or
// type declared at file scope) throughout a single Go source file, using go/ast's per-scope
// Object resolution to skip unrelated identifiers that merely share the same spelling in a
// different scope (e.g. a local variable or parameter shadowing the package-level name). This
// is a single-file, syntax-only rename (no cross-file/package type-checking); for a real
// project-wide rename across a whole package/module, resolve the object with go/types first
// and drive the same rewrite from a *types.Info-backed object identity instead of the file-local
// go/ast.Object used here.
func RenameIdentifier(src string, oldName string, newName string) (string, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return "", err
	}

	// Resolve which *ast.Object the file-scope declaration of oldName refers to (if any); this
	// lets us skip identifiers that resolve to a *different* (shadowing) declaration.
	fileScopeObj := file.Scope.Lookup(oldName)

	astutil.Apply(file, func(c *astutil.Cursor) bool {
		ident, ok := c.Node().(*ast.Ident)
		if !ok || ident.Name != oldName {
			return true
		}
		// An identifier with no resolved Obj (e.g. a struct field name, or a package selector)
		// that isn't the declared package-scope symbol is left untouched.
		if ident.Obj != nil && ident.Obj != fileScopeObj {
			return true
		}
		if ident.Obj == nil && fileScopeObj == nil {
			return true
		}
		ident.Name = newName
		return true
	}, nil)

	var buf bytes.Buffer
	if err := format.Node(&buf, fset, file); err != nil {
		return "", err
	}
	return buf.String(), nil
}
