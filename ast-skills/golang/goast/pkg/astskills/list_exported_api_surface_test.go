package astskills

import "testing"

func TestListExportedAPISurface(t *testing.T) {
	src := `package p

func Public() {}

func private() {}

type Widget struct{}

func (w Widget) Render() {}

func (w Widget) render() {}

const MaxSize = 10
const minSize = 1

var GlobalCount int
`
	results, err := ListExportedAPISurface(src)
	if err != nil {
		t.Fatal(err)
	}
	names := map[string]string{}
	for _, r := range results {
		names[r.Name] = r.Kind
	}
	expected := map[string]string{
		"Public":      "func",
		"Widget":      "type",
		"Render":      "method",
		"MaxSize":     "const",
		"GlobalCount": "var",
	}
	for name, kind := range expected {
		if names[name] != kind {
			t.Errorf("expected %s to be %s, got %s (all: %+v)", name, kind, names[name], results)
		}
	}
	for _, unexported := range []string{"private", "render", "minSize"} {
		if _, ok := names[unexported]; ok {
			t.Errorf("did not expect unexported %s in results", unexported)
		}
	}
}

func TestListExportedAPISurfaceNoneExported(t *testing.T) {
	src := "package p\n\nfunc private() {}\n"
	results, err := ListExportedAPISurface(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Errorf("expected no exported declarations, got %+v", results)
	}
}
