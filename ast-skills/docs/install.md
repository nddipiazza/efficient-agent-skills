---
title: Install
nav_order: 3
description: "How to install ast-skills into Claude Code, Cursor, Codex CLI, and GitHub Copilot CLI."
---

# Installing ast-skills into your AI coding agent

Every `SKILL.md` carries Claude Code / Codex CLI-compatible YAML frontmatter (`name:` /
`description:`), and the repo ships a small MCP server that exposes the whole catalog as callable
tools. Pick whichever route your agent supports.

| Agent | Recommended route |
|---|---|
| **Claude Code** | Install as a plugin from this repo's marketplace, or copy skill folders directly |
| **Codex CLI** | Copy skill folders into `~/.codex/skills/` or `.codex/skills/` |
| **Cursor** | Add the MCP server to `.cursor/mcp.json` (Cursor has no native skills system) |
| **GitHub Copilot CLI** | Add the MCP server via `/mcp add`, or copy skill folders if your version supports `/skills` |

## Claude Code — plugin marketplace (all 4 languages)

```
/plugin marketplace add nddipiazza/ast-skills
/plugin install ast-skills-java-openrewrite@ast-skills
/plugin install ast-skills-javascript-jscodeshift@ast-skills
/plugin install ast-skills-python-libcst@ast-skills
/plugin install ast-skills-golang-goast@ast-skills
```

Each language is its own installable plugin (`.claude-plugin/plugin.json` in
`java/openrewrite/`, `javascript/jscodeshift/`, `python/libcst/`, `golang/goast/`), listed in the
top-level [`.claude-plugin/marketplace.json`](https://github.com/nddipiazza/ast-skills/blob/master/.claude-plugin/marketplace.json).
Install only the languages you need.

## Claude Code / Codex CLI — manual skill folder install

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

## Cursor / GitHub Copilot CLI / anyone with MCP — the `ast-skills` MCP server

Cursor has no native skills concept, and MCP is the most confidently-documented external-tool
integration for GitHub Copilot CLI too, so [`mcp-server/`](https://github.com/nddipiazza/ast-skills/tree/master/mcp-server)
wraps the whole catalog as one MCP server exposing 3 tools: `list_skills`, `get_skill`, and
`run_java_recipe` (executes a declarative OpenRewrite recipe against a real target project). See
[`mcp-server/README.md`](https://github.com/nddipiazza/ast-skills/blob/master/mcp-server/README.md)
for exact `mcp.json` / `config.toml` snippets for Cursor, Codex CLI, Claude Code, and GitHub
Copilot CLI.

## Releases (pre-packaged archives)

Each [GitHub Release](https://github.com/nddipiazza/ast-skills/releases) ships ready-to-unpack
tarballs instead of requiring a git clone:

- `ast-skills-<version>.tar.gz` — the full catalog (all `SKILL.md` files across all languages),
  ready to copy into `~/.claude/skills/`, `~/.codex/skills/`, or unpack anywhere.
- `ast-skills-mcp-server-<version>.tar.gz` — the standalone MCP server (with `node_modules`
  bundled), ready to point a `mcp.json` / `config.toml` entry at.
