'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');

// Every AST toolchain module in the catalog, and where its skills/ dir lives
// relative to the repo root.
const MODULES = [
  { language: 'java', toolchain: 'openrewrite', dir: 'java/openrewrite' },
  { language: 'javascript', toolchain: 'jscodeshift', dir: 'javascript/jscodeshift' },
  { language: 'python', toolchain: 'libcst', dir: 'python/libcst' },
  { language: 'golang', toolchain: 'goast', dir: 'golang/goast' },
];

const REQUIRED_SECTIONS = [
  '## Problem',
  '## Why AST > LLM tokens',
  '## AST approach',
  '## Inputs / Outputs',
  '## How to run',
];

// Matches a numbering prefix like "01-" or "1." on a directory/file slug.
const NUMBERING_PREFIX_RE = /^\d+[-._]/;

// Extracts every markdown relative link target: [text](target)
function extractRelativeLinks(markdown) {
  const links = [];
  const re = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = re.exec(markdown)) !== null) {
    const target = match[1].split('#')[0].trim();
    if (target && !/^https?:\/\//i.test(target)) {
      links.push(target);
    }
  }
  return links;
}

function listModules() {
  return MODULES.map((m) => ({ ...m, absDir: path.join(REPO_ROOT, m.dir) }));
}

function listSkillDirs(moduleAbsDir) {
  const skillsDir = path.join(moduleAbsDir, 'skills');
  if (!fs.existsSync(skillsDir)) return [];
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => ({ slug: e.name, absDir: path.join(skillsDir, e.name) }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

function readSkillDoc(skillAbsDir) {
  const docPath = path.join(skillAbsDir, 'SKILL.md');
  if (!fs.existsSync(docPath)) return null;
  return { docPath, content: fs.readFileSync(docPath, 'utf8') };
}

module.exports = {
  REPO_ROOT,
  MODULES,
  REQUIRED_SECTIONS,
  NUMBERING_PREFIX_RE,
  extractRelativeLinks,
  listModules,
  listSkillDirs,
  readSkillDoc,
};
