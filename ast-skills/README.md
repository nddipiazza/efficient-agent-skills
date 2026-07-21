# ast-skills

**A library of code-intelligence "skills" that use Abstract Syntax Tree (AST) parsing to perform
codebase analysis and transformation tasks that are today commonly (and expensively) delegated to
an LLM reading raw source text.**

## Why

LLM-based coding agents frequently perform tasks like "find every usage of class `Foo`", "rename
method `bar` everywhere", or "find all classes annotated with `@Deprecated`" by grepping source
files and reading large amounts of code into context. This is:

- **Expensive** — every file has to be tokenized and read by the model, even when the actual
  answer only depends on a handful of structural facts (a type reference, a method signature, an
  annotation).
- **Imprecise** — text search can't reliably distinguish a real usage of `Foo` from a comment, a
  string literal, an unrelated `Foo` in another package, or a local variable that happens to share
  a name.
- **Non-repeatable** — the same grep-and-reason process has to be redone by the model every time,
  instead of being expressed once as a deterministic tool.

A real parser that builds a Lossless Semantic Tree / AST already knows the answers to these
questions exactly, instantly, and for free (no LLM tokens spent). This repository packages those
capabilities as **skills**: small, well-documented, independently runnable units that an agent (or
a human) can invoke as a tool instead of reading and reasoning over raw source.

## Structure

Each supported language gets its own top-level directory. Each language directory may contain one
or more AST toolchains (a language can have more than one useful parser/framework).

```
ast-skills/
└── <language>/
    └── <toolchain>/
        ├── skills/
        │   └── <skill-slug>/
        │       └── SKILL.md        <- problem, why-not-LLM, AST approach, usage, example
        └── ...                     <- the runnable implementation of the toolchain
```

### Supported languages / toolchains

| Language | Toolchain | Status |
|---|---|---|
| [Java](java) | [OpenRewrite](java/openrewrite) | skills documented, several implemented & tested |
| [JavaScript](javascript) | [jscodeshift](javascript/jscodeshift) | implemented & tested |
| [Python](python) | [LibCST](python/libcst) | implemented & tested |
| [Go](golang) | [go/ast](golang/goast) | implemented & tested |

More languages/toolchains can be added following the same pattern.

## Skill format

Every skill is a directory `skills/<slug>/SKILL.md` following this template:

- **Problem** — the task an LLM agent would otherwise do by reading source.
- **Why AST > LLM tokens** — what makes text-search unreliable or wasteful for this task.
- **AST approach** — the concrete recipe/query/visitor that answers it structurally.
- **Inputs / Outputs** — what the skill takes and what it returns (machine-readable where
  possible, e.g. JSON/CSV of file + line + symbol).
- **How to run** — exact command.
- **Status** — `implemented` (has code + test), or `declarative` (composed purely from existing
  upstream recipes), or `planned`.

## Installing these skills into your AI coding agent

Every `SKILL.md` already carries Claude Code / Codex CLI-compatible YAML frontmatter
(`name:`/`description:`), and the repo ships a small MCP server that exposes the whole catalog as
callable tools. Pick whichever route your agent supports:

| Agent | Recommended route |
|---|---|
| **Claude Code** | Install as a plugin from this repo's marketplace, or copy skill folders directly |
| **Codex CLI** | Copy skill folders into `~/.codex/skills/` or `.codex/skills/` |
| **Cursor** | Add the MCP server to `.cursor/mcp.json` (Cursor has no native skills system) |
| **GitHub Copilot CLI** | Add the MCP server via `/mcp add`, or copy skill folders if your version supports `/skills` |

### Claude Code — plugin marketplace (all 4 languages)

```
/plugin marketplace add nddipiazza/ast-skills
/plugin install ast-skills-java-openrewrite@ast-skills
/plugin install ast-skills-javascript-jscodeshift@ast-skills
/plugin install ast-skills-python-libcst@ast-skills
/plugin install ast-skills-golang-goast@ast-skills
```

Each language is its own installable plugin (`.claude-plugin/plugin.json` in
`java/openrewrite/`, `javascript/jscodeshift/`, `python/libcst/`, `golang/goast/`), listed in the
top-level [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json). Install only the
languages you need.

### Claude Code / Codex CLI — manual skill folder install

Both tools look for `SKILL.md` (with YAML frontmatter) under a `skills/` directory. Copy whichever
skills you want directly — no build step required:

```bash
# Claude Code, personal (all projects):
cp -r java/openrewrite/skills/find-class-usages ~/.claude/skills/

# Claude Code, project-scoped:
cp -r java/openrewrite/skills/find-class-usages /path/to/your/project/.claude/skills/

# Codex CLI, personal:
cp -r java/openrewrite/skills/find-class-usages ~/.codex/skills/
```

Or copy an entire language's `skills/` directory to install all of it at once.

### Cursor / GitHub Copilot CLI / anyone with MCP — the `ast-skills` MCP server

Cursor has no native skills concept, and MCP is the most confidently-documented external-tool
integration for GitHub Copilot CLI too, so [`mcp-server/`](mcp-server) wraps the whole catalog as
one MCP server exposing 3 tools: `list_skills`, `get_skill`, and `run_java_recipe` (executes a
declarative OpenRewrite recipe against a real target project). See
[`mcp-server/README.md`](mcp-server/README.md) for exact `mcp.json`/`config.toml` snippets for
Cursor, Codex CLI, Claude Code, and GitHub Copilot CLI.

## Releases

Each [GitHub Release](https://github.com/nddipiazza/ast-skills/releases) ships:

- `ast-skills-<version>.tar.gz` — the full catalog (all `SKILL.md` files across all languages),
  ready to copy into `~/.claude/skills/`, `~/.codex/skills/`, or unpack anywhere.
- `ast-skills-mcp-server-<version>.tar.gz` — the standalone MCP server (with `node_modules`
  bundled), ready to point a `mcp.json`/`config.toml` entry at.

## Testing the catalog itself

Each language module has its own unit tests (`mvn test`, `npm test`, `pytest`, `go test`). On top
of that, [`testing/`](testing) is a Node/Jest harness that validates the catalog's structure
(every skill has a well-formed `SKILL.md`, no dead links, no numbering) and runs integration
tests that invoke each real skill end-to-end against fixture source files, across all four
languages. See [`testing/README.md`](testing/README.md).

## License

MIT — see [LICENSE](LICENSE).

## Documentation site

Full browsable docs (catalog, install steps, and the empirical Tika token-usage examples) are
published via GitHub Pages: **https://nddipiazza.github.io/ast-skills/**. Source lives in
[`docs/`](docs).
