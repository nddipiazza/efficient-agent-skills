package astskills

import "testing"

func TestFindTodoComments(t *testing.T) {
	src := `package p

// TODO: refactor this
func foo() {}

// just a normal comment
var x = 1 // FIXME broken
`
	results, err := FindTodoComments(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 2 {
		t.Fatalf("expected 2 marker comments, got %d: %+v", len(results), results)
	}
	if results[0].Marker != "TODO" || results[1].Marker != "FIXME" {
		t.Errorf("unexpected markers: %+v", results)
	}
}

func TestFindTodoCommentsNoMarkers(t *testing.T) {
	src := "package p\n\n// just a normal comment\nvar x = 1\n"
	results, err := FindTodoComments(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Errorf("expected no markers, got %+v", results)
	}
}
