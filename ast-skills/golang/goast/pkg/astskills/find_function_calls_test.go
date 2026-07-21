package astskills

import "testing"

func TestFindFunctionCalls(t *testing.T) {
	src := `package p

func run() {
	doThing()
	doOtherThing()
	x := doThing
	_ = x
}
`
	sites, err := FindFunctionCalls(src, "doThing")
	if err != nil {
		t.Fatal(err)
	}
	if len(sites) != 1 {
		t.Fatalf("expected 1 call site, got %d: %+v", len(sites), sites)
	}
	if sites[0].Line != 4 {
		t.Errorf("expected call at line 4, got %d", sites[0].Line)
	}
}

func TestFindFunctionCallsNoMatches(t *testing.T) {
	src := "package p\n\nfunc run() {\n\tdoOtherThing()\n}\n"
	sites, err := FindFunctionCalls(src, "doThing")
	if err != nil {
		t.Fatal(err)
	}
	if len(sites) != 0 {
		t.Errorf("expected no call sites, got %+v", sites)
	}
}
