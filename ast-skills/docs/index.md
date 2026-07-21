---
title: Home
layout: home
nav_order: 1
description: "ast-skills: AST-powered skills for AI coding agents."
permalink: /
---

# ast-skills
{: .fs-9 }

A library of code-intelligence **skills** that use Abstract Syntax Tree (AST) parsing to perform
codebase analysis and transformation tasks that today are commonly (and expensively) delegated to
an LLM reading raw source text.
{: .fs-6 .fw-300 }

[Get started](install){: .btn .btn-primary .fs-5 .mb-4 .mb-md-0 .mr-2 }
[View catalog](catalog){: .btn .fs-5 .mb-4 .mb-md-0 .mr-2 }
[View on GitHub](https://github.com/nddipiazza/ast-skills){: .btn .fs-5 }

---

## Why AST instead of LLM tokens?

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

## Supported languages / toolchains

| Language | Toolchain | Status |
|---|---|---|
| [Java](https://github.com/nddipiazza/ast-skills/tree/master/java) | [OpenRewrite](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite) | skills documented, several implemented & tested |
| [JavaScript](https://github.com/nddipiazza/ast-skills/tree/master/javascript) | [jscodeshift](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift) | implemented & tested |
| [Python](https://github.com/nddipiazza/ast-skills/tree/master/python) | [LibCST](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst) | implemented & tested |
| [Go](https://github.com/nddipiazza/ast-skills/tree/master/golang) | [go/ast](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast) | implemented & tested |

See the [Catalog](catalog) page for the full skill list, [Install](install) for setup steps in
Claude Code, Cursor, Codex CLI, and GitHub Copilot CLI, and [Examples](examples) for real
empirical results (measured token usage) from using these skills against live Apache Tika JIRAs.
