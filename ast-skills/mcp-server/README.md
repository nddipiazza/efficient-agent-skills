# ast-skills MCP server

An [MCP](https://modelcontextprotocol.io) server that exposes the entire [ast-skills](..)
catalog — Java/OpenRewrite, JavaScript/jscodeshift, Python/LibCST, Go/go-ast — as callable tools,
so any MCP-capable agent (Cursor, Claude Code, Codex CLI, GitHub Copilot CLI) can discover and use
these AST-based skills without spawning a separate integration per tool.

## Tools

| Tool | What it does |
|---|---|
| `list_skills` | Lists every skill in the catalog (optionally filtered by `language`), including whether it's directly runnable via `run_java_recipe`. **Call this first**, before falling back to grep/manual file reading. |
| `get_skill` | Returns the full `SKILL.md` for a skill by slug, plus (for `java/openrewrite` skills) the raw `recipe.yml` so you can see its exact placeholder option keys. **Call this before `run_java_recipe`** — you need the real option names to target your actual class/method. |
| `run_java_recipe` | Actually executes a declarative `java/openrewrite` skill (backed by `recipe.yml`) against a real target Maven project, using the real `rewrite-maven-plugin`. Defaults to `dryRun` (diff only); pass `mode: "run"` to apply changes in place. |

Only `java/openrewrite`'s ~30 declarative recipes are runnable generically today, because
`recipe.yml` is fully machine-readable (recipe class + options). The other languages' skills are
implemented as library functions with their own test suites (Jest/pytest/`go test`) — `get_skill`
gives an agent the exact snippet to run or adapt.

### `run_java_recipe` requires `options` to search for anything real

Every checked-in `recipe.yml` ships with an illustrative **placeholder** value (e.g.
`fullyQualifiedTypeName: com.acme.billing.Invoice`) so it reads as documentation on its own.
Calling `run_java_recipe` **without** overriding that placeholder searches for
`com.acme.billing.Invoice` — not your real target — and reports no matches. Always:

1. Call `get_skill` for the slug you want, and read the `recipe.yml` block it returns to see the
   exact option key name(s) (they differ per recipe, e.g. `fullyQualifiedTypeName` for
   `find-class-usages`, `methodPattern` for `find-method-callers`).
2. Call `run_java_recipe` with an `options` map overriding those keys with your real target, e.g.:

   ```json
   {
     "slug": "find-class-usages",
     "targetProjectDir": "/abs/path/to/target-repo",
     "options": { "fullyQualifiedTypeName": "org.apache.tika.parser.pdf.PDFParserConfig" }
   }
   ```

An `options` key that doesn't match any existing option on the recipe's steps is reported back as
an error (`unmatchedKeys`) rather than silently ignored, so a typo'd option name fails loudly.

The result also includes `matched` (boolean) and `patch` (the unified diff of what was found/would
change, or `null` if nothing matched) — read `patch`, not `stdout`, since Maven runs with `-q` and
its human-readable "these recipes would make changes to ..." summary lines are suppressed.

## Install

```bash
cd mcp-server
npm install
```

The server entrypoint is `src/server.js` and talks stdio MCP. Point any MCP client config at:

```
node /absolute/path/to/ast-skills/mcp-server/src/server.js
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "ast-skills": {
      "command": "node",
      "args": ["/absolute/path/to/ast-skills/mcp-server/src/server.js"]
    }
  }
}
```

### Codex CLI

Either edit `~/.codex/config.toml`:

```toml
[mcp_servers.ast-skills]
command = "node"
args = ["/absolute/path/to/ast-skills/mcp-server/src/server.js"]
```

or run:

```bash
codex mcp add ast-skills -- node /absolute/path/to/ast-skills/mcp-server/src/server.js
```

### Claude Code

```bash
claude mcp add ast-skills -- node /absolute/path/to/ast-skills/mcp-server/src/server.js
```

(Claude Code users who only want the Java/OpenRewrite, JS, Python, or Go skills as native
`SKILL.md` files rather than MCP tools can instead install the corresponding plugin — see the
[top-level README](../README.md#claude-code--plugin-marketplace-all-4-languages).)

### GitHub Copilot CLI

```
/mcp add ast-skills -- node /absolute/path/to/ast-skills/mcp-server/src/server.js
```

## Testing

```bash
npm test                                    # all tests, including the slow real-Maven e2e test
npx jest tests/catalog.test.js tests/run-java-recipe.test.js tests/server.integration.test.js
                                             # fast unit + in-memory protocol tests only (~1s)
```

- `tests/catalog.test.js` — unit tests for catalog discovery (reads real `SKILL.md` frontmatter
  across all 4 language modules).
- `tests/run-java-recipe.test.js` — unit tests for `recipe.yml` parsing and Maven artifact
  coordinate mapping (no Maven invoked).
- `tests/server.integration.test.js` — connects a real MCP `Client` to the real server over an
  `InMemoryTransport`, driving the actual MCP protocol (`initialize`, `tools/list`, `tools/call`).
- `tests/run-java-recipe.e2e.test.js` — real end-to-end test: calls `run_java_recipe` and lets it
  actually invoke `mvn ... rewrite-maven-plugin:dryRun` against a scratch copy of the shared
  fixture Maven project (~14s).

`npm run` uses Node's native ESM support (`"type": "module"` in `package.json`); Jest is run with
`--experimental-vm-modules` (see the `test` script in `package.json`).
