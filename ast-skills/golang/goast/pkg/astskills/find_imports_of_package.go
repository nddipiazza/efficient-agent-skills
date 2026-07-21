package astskills

import (
	"go/parser"
	"go/token"
	"strconv"
)

// ImportSite is a single import declaration referencing the searched-for package.
type ImportSite struct {
	Line      int
	LocalName string // the name this import is bound to in the file (alias, or the default name)
}

// FindImportsOfPackage finds every import declaration in the given Go source whose import path
// matches importPath exactly, returning the line and local binding name (accounting for renamed
// imports, e.g. `f "fmt"`, and blank/dot imports) for each - the AST-precise version of grepping
// for the import path, which cannot resolve what name the package is actually bound to in the
// file.
func FindImportsOfPackage(src string, importPath string) ([]ImportSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var sites []ImportSite
	for _, imp := range file.Imports {
		path, err := strconv.Unquote(imp.Path.Value)
		if err != nil || path != importPath {
			continue
		}
		local := ""
		switch {
		case imp.Name == nil:
			local = defaultPackageName(path)
		default:
			local = imp.Name.Name
		}
		pos := fset.Position(imp.Pos())
		sites = append(sites, ImportSite{Line: pos.Line, LocalName: local})
	}
	return sites, nil
}

// defaultPackageName approximates the package name bound by an unaliased import: the last path
// segment. This is a heuristic (the real name comes from the package's own `package` clause,
// which requires loading the package), good enough for reporting purposes in this skill.
func defaultPackageName(importPath string) string {
	for i := len(importPath) - 1; i >= 0; i-- {
		if importPath[i] == '/' {
			return importPath[i+1:]
		}
	}
	return importPath
}
