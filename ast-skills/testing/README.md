# testing / ast-skills-test-harness

A Node/Jest project that tests the **catalog itself**, separate from each language module's own
unit tests (`mvn test`, `npm test`, `pytest`, `go test`), which already cover each skill's
implementation in isolation.

This harness has two layers:

## Unit tests (`tests/unit/`)

Validates the shape of the skill catalog, not any particular skill's logic:

- Every `<language>/<toolchain>/skills/<slug>/` has a `SKILL.md` with all required sections
  (Problem / Why AST > LLM tokens / AST approach / Inputs-Outputs / How to run).
- No numbering prefixes or fixed skill counts have crept back into slugs, filenames, or prose.
- Every relative link inside a `SKILL.md` resolves to a real file.
- Every module's `README.md` indexes every skill directory that actually exists on disk.

These tests are fast (no subprocesses) and run in well under a second — they're the thing to run
after adding/renaming/moving any skill.

## Integration tests (`tests/integration/`)

Actually invokes each real skill against small fixture source files under `fixtures/`, the same
way an agent or a human would run it per the skill's own "How to run" instructions — not mocked,
not re-implemented:

- **JavaScript**: shells out to the real `jscodeshift` CLI against `fixtures/javascript/sample.js`.
- **Python**: spawns `python3`, importing the real `ast_skills_libcst` package against
  `fixtures/python/sample.py`.
- **Go**: `go run`s a tiny generated harness that imports the real `astskills` package against
  `fixtures/golang/sample.go`.
- **Java**: copies `fixtures/java/sample-project/` into a scratch git repo and runs the real
  `org.openrewrite.maven:rewrite-maven-plugin:dryRun` goal with the skill's actual `recipe.yml`,
  then asserts on the generated patch.

This is what caught a real bug while building this harness: `find-comments-by-pattern`'s
`recipe.yml` used a `pattern:` (singular) key, but `org.openrewrite.java.search.FindComments`
actually requires `patterns:` (a list) — the recipe would fail validation the moment anyone ran
it for real. Fixed as part of adding this test.

## Running

```bash
cd testing
npm install
npm test              # unit + integration
npm run test:unit     # fast, no subprocesses/toolchains required
npm run test:integration   # requires npm/python3/go/mvn all installed and on PATH
```

## Project layout

```
testing/
├── package.json
├── src/catalog.js                 <- shared helpers for walking the skill catalog
├── fixtures/
│   ├── java/sample-project/       <- tiny Maven project (git-initialized per test run)
│   ├── javascript/sample.js
│   ├── python/sample.py
│   └── golang/sample.go
└── tests/
    ├── unit/catalog.test.js
    └── integration/
        ├── java.integration.test.js
        ├── javascript.integration.test.js
        ├── python.integration.test.js
        └── golang.integration.test.js
```

## Declarative recipe.yml smoke tests

`tests/integration/java-recipe-smoke.integration.test.js` runs the real
`org.openrewrite.maven:rewrite-maven-plugin:dryRun` goal for **every** declarative skill's
`recipe.yml` (all 30 of them) against the fixture Maven project, and asserts it doesn't crash.
This generically catches config bugs that a single hand-written assertion wouldn't - it's what
caught two real bugs while building this harness:

- `find-comments-by-pattern/recipe.yml` used a `pattern:` (singular) key where
  `org.openrewrite.java.search.FindComments` actually requires `patterns:` (a list).
- `find-symbol-references/recipe.yml` had an unescaped nested double-quote in its `displayName`
  (`"...generic "go to references")"`), which broke YAML parsing entirely.

Both are now fixed. `tests/integration/java-implemented-skills.integration.test.js` runs the
Java module's own `mvn test` (the 4 "implemented" custom-Recipe skills already have
RewriteTest-based JUnit tests) so the full 34-skill catalog is exercised for real, either via a
generic dryRun smoke test or via its own dedicated test suite.
