package astskills

import "testing"

func TestFindDeprecatedDeclarations(t *testing.T) {
	src := `package p

// OldFunc does the old thing.
//
// Deprecated: use NewFunc instead.
func OldFunc() {}

// NewFunc does the new thing.
func NewFunc() {}
`
	results, err := FindDeprecatedDeclarations(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 1 {
		t.Fatalf("expected 1 deprecated declaration, got %+v", results)
	}
	if results[0].Name != "OldFunc" {
		t.Errorf("expected OldFunc, got %s", results[0].Name)
	}
	if results[0].Reason != "use NewFunc instead." {
		t.Errorf("expected reason 'use NewFunc instead.', got %q", results[0].Reason)
	}
}

func TestFindDeprecatedDeclarationsNoneDeprecated(t *testing.T) {
	src := "package p\n\n// NewFunc does the new thing.\nfunc NewFunc() {}\n"
	results, err := FindDeprecatedDeclarations(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Errorf("expected none deprecated, got %+v", results)
	}
}
