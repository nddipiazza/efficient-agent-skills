package astskills

import "testing"

func TestFindImportsOfPackage(t *testing.T) {
	src := `package p

import (
	f "fmt"
	"os"
)

func run() {
	f.Println(os.Args)
}
`
	sites, err := FindImportsOfPackage(src, "fmt")
	if err != nil {
		t.Fatal(err)
	}
	if len(sites) != 1 || sites[0].LocalName != "f" {
		t.Fatalf("expected one import bound as f, got %+v", sites)
	}
}

func TestFindImportsOfPackageDefaultName(t *testing.T) {
	src := "package p\n\nimport \"os\"\n\nfunc run() { _ = os.Args }\n"
	sites, err := FindImportsOfPackage(src, "os")
	if err != nil {
		t.Fatal(err)
	}
	if len(sites) != 1 || sites[0].LocalName != "os" {
		t.Fatalf("expected one import bound as os, got %+v", sites)
	}
}

func TestFindImportsOfPackageNoMatch(t *testing.T) {
	src := "package p\n\nimport \"os\"\n\nfunc run() { _ = os.Args }\n"
	sites, err := FindImportsOfPackage(src, "fmt")
	if err != nil {
		t.Fatal(err)
	}
	if len(sites) != 0 {
		t.Errorf("expected no matches, got %+v", sites)
	}
}
