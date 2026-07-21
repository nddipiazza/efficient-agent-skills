package astskills

import (
	"reflect"
	"testing"
)

func TestFindUnusedImports(t *testing.T) {
	src := `package p

import (
	"fmt"
	"os"
)

func run() {
	fmt.Println("hi")
}
`
	unused, err := FindUnusedImports(src)
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(unused, []string{"os"}) {
		t.Fatalf("expected [os], got %+v", unused)
	}
}

func TestFindUnusedImportsIgnoresBlankImport(t *testing.T) {
	src := `package p

import (
	_ "os"
	"fmt"
)

func run() {
	fmt.Println("hi")
}
`
	unused, err := FindUnusedImports(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(unused) != 0 {
		t.Errorf("expected no unused (blank import excluded), got %+v", unused)
	}
}

func TestFindUnusedImportsNoneUnused(t *testing.T) {
	src := "package p\n\nimport \"fmt\"\n\nfunc run() { fmt.Println(\"hi\") }\n"
	unused, err := FindUnusedImports(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(unused) != 0 {
		t.Errorf("expected no unused imports, got %+v", unused)
	}
}
