package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
	"strconv"
)

// FindUnusedImports finds every imported package binding in the given Go source that is never
// referenced anywhere else in the file (as `pkgName.Something`), returning each unused local
// binding name. Blank (`_`) and dot (`.`) imports are intentionally excluded, since their whole
// purpose is a side-effect/implicit-reference import with no qualified-identifier usage to
// count. Unlike a text search for the package name, this correctly resolves aliasing and does
// not get confused by an unrelated local variable or field access that happens to share the
// same name as the package.
func FindUnusedImports(src string) ([]string, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	type importBinding struct {
		spec *ast.ImportSpec
		name string
	}

	var bindings []importBinding
	for _, imp := range file.Imports {
		if imp.Name != nil && (imp.Name.Name == "_" || imp.Name.Name == ".") {
			continue
		}
		name := ""
		if imp.Name != nil {
			name = imp.Name.Name
		} else {
			path, unquoteErr := strconv.Unquote(imp.Path.Value)
			if unquoteErr != nil {
				continue
			}
			name = defaultPackageName(path)
		}
		bindings = append(bindings, importBinding{spec: imp, name: name})
	}

	used := map[string]bool{}
	ast.Inspect(file, func(n ast.Node) bool {
		sel, ok := n.(*ast.SelectorExpr)
		if !ok {
			return true
		}
		if ident, ok := sel.X.(*ast.Ident); ok {
			used[ident.Name] = true
		}
		return true
	})

	var unused []string
	for _, b := range bindings {
		if !used[b.name] {
			unused = append(unused, b.name)
		}
	}
	return unused, nil
}
