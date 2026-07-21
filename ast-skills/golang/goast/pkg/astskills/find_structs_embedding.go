package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
)

// StructSite is a single struct type declaration that embeds the searched-for type.
type StructSite struct {
	Line       int
	StructName string
}

func embeddedTypeName(expr ast.Expr) string {
	switch t := expr.(type) {
	case *ast.Ident:
		return t.Name
	case *ast.SelectorExpr:
		return t.Sel.Name
	case *ast.StarExpr:
		return embeddedTypeName(t.X)
	default:
		return ""
	}
}

// FindStructsEmbedding finds every struct type declaration that embeds a given type name
// (matching either a bare identifier embed, e.g. `Base`, a pointer embed `*Base`, or a
// dotted/package-qualified embed `pkg.Base`) - the Go analog of the Java
// "find-interface-implementations"/class-hierarchy family of skills, since Go uses struct
// embedding rather than class inheritance for this kind of "is-a" composition. Unlike a text
// search for the type name, this correctly distinguishes an embedded field (no field name, just
// the type) from a regular named field that merely has the same type.
func FindStructsEmbedding(src string, typeName string) ([]StructSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var results []StructSite
	ast.Inspect(file, func(n ast.Node) bool {
		typeSpec, ok := n.(*ast.TypeSpec)
		if !ok {
			return true
		}
		structType, ok := typeSpec.Type.(*ast.StructType)
		if !ok {
			return true
		}
		for _, field := range structType.Fields.List {
			if len(field.Names) != 0 {
				continue // not an embedded field, it has an explicit field name
			}
			if embeddedTypeName(field.Type) == typeName {
				pos := fset.Position(typeSpec.Pos())
				results = append(results, StructSite{Line: pos.Line, StructName: typeSpec.Name.Name})
				break
			}
		}
		return true
	})
	return results, nil
}
