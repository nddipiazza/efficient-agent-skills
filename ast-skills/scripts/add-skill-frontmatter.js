#!/usr/bin/env node
'use strict';

/**
 * Adds Claude Code / Codex CLI - compatible YAML frontmatter (`name:` + `description:`) to the
 * top of every skills/<slug>/SKILL.md in the catalog, in place. Idempotent - skips files that
 * already start with `---`.
 *
 * This is what turns this repo's existing SKILL.md docs (which were already written in a
 * Problem / Why-AST / AST-approach / Inputs-Outputs / How-to-run format) into skills that
 * Claude Code, Codex CLI, and any other SKILL.md-compatible agent can load directly and
 * auto-select based on `description`, with zero content duplication - see install/README.md.
 *
 * Usage: node scripts/add-skill-frontmatter.js
 */

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..');

const MODULES = [
  { language: 'java', toolchain: 'openrewrite', dir: 'java/openrewrite' },
  { language: 'javascript', toolchain: 'jscodeshift', dir: 'javascript/jscodeshift' },
  { language: 'python', toolchain: 'libcst', dir: 'python/libcst' },
  { language: 'golang', toolchain: 'goast', dir: 'golang/goast' },
];

// Pulls the H1 title and the body of the "## Problem" section out of a SKILL.md, to derive a
// frontmatter `description` without duplicating prose by hand for 60+ skills.
function extractTitleAndProblem(markdown) {
  const titleMatch = markdown.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const problemMatch = markdown.match(/^## Problem\s*\n+([\s\S]*?)(?=\n##\s|\n$)/m);
  const problem = problemMatch
    ? problemMatch[1].trim().replace(/\s+/g, ' ')
    : '';

  return { title, problem };
}

function buildFrontmatter({ slug, language, toolchain, title, problem }) {
  const description = `AST-based skill (${language}/${toolchain}): ${problem || title}`.replace(/"/g, "'");
  const lines = [
    '---',
    `name: ${slug}`,
    `description: >-`,
    `  ${description}`,
    '---',
    '',
  ];
  return lines.join('\n');
}

function processModule(mod) {
  const skillsDir = path.join(REPO_ROOT, mod.dir, 'skills');
  if (!fs.existsSync(skillsDir)) return { updated: 0, skipped: 0 };

  let updated = 0;
  let skipped = 0;

  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    const docPath = path.join(skillsDir, slug, 'SKILL.md');
    if (!fs.existsSync(docPath)) continue;

    const content = fs.readFileSync(docPath, 'utf8');
    if (content.startsWith('---\n')) {
      skipped += 1;
      continue;
    }

    const { title, problem } = extractTitleAndProblem(content);
    const frontmatter = buildFrontmatter({ slug, language: mod.language, toolchain: mod.toolchain, title, problem });
    fs.writeFileSync(docPath, frontmatter + content);
    updated += 1;
  }

  return { updated, skipped };
}

function main() {
  let totalUpdated = 0;
  let totalSkipped = 0;
  for (const mod of MODULES) {
    const { updated, skipped } = processModule(mod);
    console.log(`${mod.language}/${mod.toolchain}: added frontmatter to ${updated}, skipped ${skipped} (already had it)`);
    totalUpdated += updated;
    totalSkipped += skipped;
  }
  console.log(`\nTotal: ${totalUpdated} updated, ${totalSkipped} skipped`);
}

main();
