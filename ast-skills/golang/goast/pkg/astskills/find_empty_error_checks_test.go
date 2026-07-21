package astskills

import "testing"

func TestFindEmptyErrorChecks(t *testing.T) {
	src := `package p

func run() error {
	err := doThing()
	if err != nil {
	}
	if err2 := doOther(); err2 != nil {
		return err2
	}
	return nil
}
`
	results, err := FindEmptyErrorChecks(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 1 || results[0].ErrVar != "err" {
		t.Fatalf("expected one empty check on err, got %+v", results)
	}
}

func TestFindEmptyErrorChecksNoneEmpty(t *testing.T) {
	src := `package p

func run() error {
	err := doThing()
	if err != nil {
		return err
	}
	return nil
}
`
	results, err := FindEmptyErrorChecks(src)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Errorf("expected no empty checks, got %+v", results)
	}
}
