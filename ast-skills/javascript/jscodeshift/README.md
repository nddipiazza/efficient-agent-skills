# javascript / jscodeshift

AST skills for JavaScript/TypeScript built on [jscodeshift](https://github.com/facebook/jscodeshift),
Facebook's codemod toolkit on top of the [ast-types](https://github.com/benjamn/ast-types) library
and a Babel-based parser. jscodeshift parses source into a full AST and exposes a jQuery-like
`find`/`filter`/`replaceWith` API over it, so these skills answer structural questions exactly,
without an LLM reading and reasoning over raw source text.

## The skills

| Skill | Status | Transform |
|---|---|---|
| [Find every call to a specific function](skills/find-function-calls) | implemented | [`find-function-calls.js`](src/transforms/find-function-calls.js) |
| [Find every import of a specific module](skills/find-imports-of-module) | implemented | [`find-imports-of-module.js`](src/transforms/find-imports-of-module.js) |
| [Rename an identifier across a module](skills/rename-identifier) | implemented | [`rename-identifier.js`](src/transforms/rename-identifier.js) |
| [Find (and optionally remove) unused imports](skills/find-unused-imports) | implemented | [`find-unused-imports.js`](src/transforms/find-unused-imports.js) |
| [Find TODO/FIXME comments](skills/find-todo-comments) | implemented | [`find-todo-comments.js`](src/transforms/find-todo-comments.js) |
| [Find console.* calls](skills/find-console-calls) | implemented | [`find-console-calls.js`](src/transforms/find-console-calls.js) |
| [Convert var to let/const](skills/convert-var-to-let-const) | implemented | [`convert-var-to-let-const.js`](src/transforms/convert-var-to-let-const.js) |
| [Find classes extending a specific base class](skills/find-classes-extending) | implemented | [`find-classes-extending.js`](src/transforms/find-classes-extending.js) |
| [List a module's exported API surface](skills/list-exported-api-surface) | implemented | [`list-exported-api-surface.js`](src/transforms/list-exported-api-surface.js) |

All skills in this module are "implemented" — jscodeshift doesn't ship a large catalog of
pre-built recipes analogous to OpenRewrite's, so every skill here is bespoke transform code with
its own Jest test suite. New skills are added as more useful jscodeshift-based operations are
catalogued — the list above is not a fixed/final count.

## Project layout

```
jscodeshift/
├── package.json
├── skills/<slug>/
│   └── SKILL.md                        <- problem / why-AST / how to run
└── src/
    └── transforms/
        ├── <slug>.js                   <- the transform
        └── __tests__/<slug>.test.js    <- jest test
```

## Building & testing

```bash
cd javascript/jscodeshift
npm install
npm test
```

## Running a skill against a real project

```bash
npx jscodeshift -t src/transforms/find-function-calls.js --functionName=doThing /path/to/target/src
```

Pass `--dry` to preview changes without writing files, and `--print` to see the resulting diff.
Transforms that only report findings (rather than rewriting code) print marker comments inline;
run with `--dry --print` to inspect output without modifying the target project.
