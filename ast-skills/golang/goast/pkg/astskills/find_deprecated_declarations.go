package astskills

import (
	"go/ast"
	"go/parser"
	"go/token"
	"strings"
)

// DeprecatedSite is a single top-level declaration whose doc comment follows Go's
// "Deprecated: ..." convention (https://go.dev/wiki/Deprecated).
type DeprecatedSite struct {
	Line   int
	Name   string
	Reason string
}

// FindDeprecatedDeclarations finds every top-level func, type, const, or var declaration whose
// doc comment contains a paragraph starting with "Deprecated:", per the Go convention used by
// tools like staticcheck/go vet - the AST-precise version of grepping for "Deprecated" that
// correctly associates the marker with the specific declaration it documents (not just the
// nearest preceding line of text) and extracts the reason text that follows the marker.
func FindDeprecatedDeclarations(src string) ([]DeprecatedSite, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var results []DeprecatedSite
	check := func(doc *ast.CommentGroup, pos token.Pos, name string) {
		if doc == nil {
			return
		}
		text := doc.Text()
		for _, paragraph := range strings.Split(text, "\n\n") {
			if strings.HasPrefix(paragraph, "Deprecated:") {
				reason := strings.TrimSpace(strings.TrimPrefix(paragraph, "Deprecated:"))
				p := fset.Position(pos)
				results = append(results, DeprecatedSite{Line: p.Line, Name: name, Reason: reason})
				return
			}
		}
	}

	for _, decl := range file.Decls {
		switch d := decl.(type) {
		case *ast.FuncDecl:
			check(d.Doc, d.Pos(), d.Name.Name)
		case *ast.GenDecl:
			doc := d.Doc
			for _, spec := range d.Specs {
				switch s := spec.(type) {
				case *ast.TypeSpec:
					specDoc := s.Doc
					if specDoc == nil {
						specDoc = doc
					}
					check(specDoc, s.Pos(), s.Name.Name)
				case *ast.ValueSpec:
					specDoc := s.Doc
					if specDoc == nil {
						specDoc = doc
					}
					for _, name := range s.Names {
						check(specDoc, name.Pos(), name.Name)
					}
				}
			}
		}
	}
	return results, nil
}
