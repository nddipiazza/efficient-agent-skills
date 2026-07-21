package astskills

import (
	"strings"
	"testing"
)

func TestRenameIdentifierRenamesDeclarationAndReferences(t *testing.T) {
	src := `package p

func oldName(x int) int {
	return x + 1
}

func caller() int {
	return oldName(2)
}
`
	out, err := RenameIdentifier(src, "oldName", "newName")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(out, "func newName(x int) int") {
		t.Errorf("expected renamed declaration, got:\n%s", out)
	}
	if !strings.Contains(out, "return newName(2)") {
		t.Errorf("expected renamed call, got:\n%s", out)
	}
}

func TestRenameIdentifierSkipsShadowedLocal(t *testing.T) {
	src := `package p

func oldName() int {
	return 1
}

func shadow() int {
	oldName := 5
	return oldName
}
`
	out, err := RenameIdentifier(src, "oldName", "newName")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(out, "func newName() int") {
		t.Errorf("expected top-level func renamed, got:\n%s", out)
	}
	if !strings.Contains(out, "oldName := 5") || !strings.Contains(out, "return oldName") {
		t.Errorf("expected shadowed local left untouched, got:\n%s", out)
	}
}
