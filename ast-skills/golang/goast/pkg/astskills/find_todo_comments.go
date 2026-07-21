package astskills

import (
	"go/parser"
	"go/token"
	"regexp"
)

var markerPattern = regexp.MustCompile(`\b(TODO|FIXME|HACK|XXX)\b`)

// MarkerComment is a single TODO/FIXME/HACK/XXX comment found by FindTodoComments.
type MarkerComment struct {
	Line   int
	Marker string
	Text   string
}

// FindTodoComments finds every line or block comment in the given Go source whose text contains
// a TODO/FIXME/HACK/XXX marker, returning the line number, matched marker, and full comment
// text - the structural version of grepping for "TODO" that walks the file's comment map
// directly instead of scanning raw text lines (so it's immune to false positives inside string
// literals that happen to contain the word "TODO").
func FindTodoComments(src string) ([]MarkerComment, error) {
	fset := token.NewFileSet()
	file, err := parser.ParseFile(fset, "src.go", src, parser.ParseComments)
	if err != nil {
		return nil, err
	}

	var results []MarkerComment
	for _, group := range file.Comments {
		for _, comment := range group.List {
			match := markerPattern.FindStringSubmatch(comment.Text)
			if match == nil {
				continue
			}
			pos := fset.Position(comment.Pos())
			results = append(results, MarkerComment{Line: pos.Line, Marker: match[1], Text: comment.Text})
		}
	}
	return results, nil
}
