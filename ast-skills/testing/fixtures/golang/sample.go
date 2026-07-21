package sample

import "fmt"

// TODO: replace this with a real implementation
func Greet(name string) string {
	fmt.Println("hello", name)
	return name
}

type Base struct {
	ID int
}

type Widget struct {
	Base
	Name string
}

func checkErr(err error) {
	if err != nil {
	}
}

func UseGreet() string {
	return Greet("world")
}

// Deprecated: use Greet instead.
func OldGreet(name string) string {
	return name
}
