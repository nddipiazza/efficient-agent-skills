package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
)

// ExportedSite is a single exported (capitalized) top-level declaration that is part of a
// package's public API surface.
type ExportedSite struct {
	Line int
	Name string
	Kind string // "func", "type", "const", "var", "method"
}

// ListExportedAPISurface finds every exported (capitalized-name) top-level function, type,
// const, var, and method declaration in the given Go source - the Go analog of the Java
// "list-public-api-surface" skill. Determining Go's public API surface is a pure naming-
// convention check (exported == starts with an uppercase letter) but still requires walking
// every declaration kind including methods (whose exported-ness is independent of their
// receiver type's exported-ness) and multi-name var/const blocks
// (`const A, b, C = 1, 2, 3`), which a raw text scan handles inconsistently.
func ListExportedAPISurface(src string) ([]ExportedSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var results []ExportedSite
	for _, decl := range file.Decls {
		switch d := decl.(type) {
		case *ast.FuncDecl:
			if !ast.IsExported(d.Name.Name) {
				continue
			}
			kind := "func"
			if d.Recv != nil {
				kind = "method"
			}
			pos := fset.Position(d.Pos())
			results = append(results, ExportedSite{Line: pos.Line, Name: d.Name.Name, Kind: kind})
		case *ast.GenDecl:
			kind := "var"
			switch d.Tok {
			case token.TYPE:
				kind = "type"
			case token.CONST:
				kind = "const"
			}
			for _, spec := range d.Specs {
				switch s := spec.(type) {
				case *ast.TypeSpec:
					if ast.IsExported(s.Name.Name) {
						pos := fset.Position(s.Pos())
						results = append(results, ExportedSite{Line: pos.Line, Name: s.Name.Name, Kind: kind})
					}
				case *ast.ValueSpec:
					for _, name := range s.Names {
						if ast.IsExported(name.Name) {
							pos := fset.Position(name.Pos())
							results = append(results, ExportedSite{Line: pos.Line, Name: name.Name, Kind: kind})
						}
					}
				}
			}
		}
	}
	return results, nil
}
