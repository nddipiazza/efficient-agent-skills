'use strict';

const path = require('path');
const os = require('os');
const fs = require('fs');
const { execFileSync } = require('child_process');

const GO_MODULE_DIR = path.resolve(__dirname, '..', '..', '..', 'golang', 'goast');
const FIXTURE = path.resolve(__dirname, '..', '..', 'fixtures', 'golang', 'sample.go');

// Writes a tiny standalone Go program that reads the fixture, calls the given
// astskills function, and prints the result as JSON - then runs it with
// `go run` from inside the goast module so it resolves the real module code.
function runSkill(funcName, extraGoArgs = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'goast-harness-'));
  const mainGo = `package main

import (
	"encoding/json"
	"fmt"
	"os"

	"github.com/nddipiazza/ast-skills/golang/goast/pkg/astskills"
)

func main() {
	src, err := os.ReadFile("${FIXTURE}")
	if err != nil {
		panic(err)
	}
	result, err := astskills.${funcName}(string(src)${extraGoArgs})
	if err != nil {
		panic(err)
	}
	out, _ := json.Marshal(result)
	fmt.Println(string(out))
}
`;
  fs.writeFileSync(path.join(dir, 'main.go'), mainGo);
  try {
    return execFileSync('go', ['run', path.join(dir, 'main.go')], {
      encoding: 'utf8',
      cwd: GO_MODULE_DIR,
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('golang/goast integration (real go/ast skills against fixture code)', () => {
  test('FindFunctionCalls locates the real bare call to Greet()', () => {
    const out = runSkill('FindFunctionCalls', ', "Greet"');
    const sites = JSON.parse(out);
    expect(sites.length).toBeGreaterThan(0);
  });

  test('FindTodoComments locates the TODO in the fixture', () => {
    const out = runSkill('FindTodoComments');
    const sites = JSON.parse(out);
    expect(sites.length).toBeGreaterThan(0);
    expect(JSON.stringify(sites)).toContain('replace this with a real implementation');
  });

  test('FindStructsEmbedding finds Widget embedding Base', () => {
    const out = runSkill('FindStructsEmbedding', ', "Base"');
    const sites = JSON.parse(out);
    expect(sites.some((s) => s.StructName === 'Widget')).toBe(true);
  });

  test('FindDeprecatedDeclarations finds OldGreet', () => {
    const out = runSkill('FindDeprecatedDeclarations');
    const sites = JSON.parse(out);
    expect(sites.some((s) => s.Name === 'OldGreet')).toBe(true);
  });
});
