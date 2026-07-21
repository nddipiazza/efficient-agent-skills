package astskills

import "testing"

func TestFindStructsEmbedding(t *testing.T) {
	src := `package p

type Base struct{}

type Foo struct {
	Base
	Name string
}

type Bar struct {
	*Base
}

type Baz struct {
	Base string
}

type Qux struct {
	pkg.Base
}
`
	results, err := FindStructsEmbedding(src, "Base")
	if err != nil {
		t.Fatal(err)
	}
	names := map[string]bool{}
	for _, r := range results {
		names[r.StructName] = true
	}
	if len(results) != 3 || !names["Foo"] || !names["Bar"] || !names["Qux"] {
		t.Fatalf("expected Foo, Bar, Qux (not Baz, which has a named field), got %+v", results)
	}
}

func TestFindStructsEmbeddingNoMatch(t *testing.T) {
	src := "package p\n\ntype Foo struct {\n\tName string\n}\n"
	results, err := FindStructsEmbedding(src, "Base")
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Errorf("expected no matches, got %+v", results)
	}
}
