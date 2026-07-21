// Shared catalog reader for the MCP server: walks the repo's 4 language/toolchain modules and
// builds a flat list of skills from each `skills/<slug>/SKILL.md`'s YAML frontmatter, without
// duplicating any content - the SKILL.md files remain the single source of truth for docs, tests,
// and this server alike.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const MODULES = [
  { language: 'java', toolchain: 'openrewrite', dir: 'java/openrewrite' },
  { language: 'javascript', toolchain: 'jscodeshift', dir: 'javascript/jscodeshift' },
  { language: 'python', toolchain: 'libcst', dir: 'python/libcst' },
  { language: 'golang', toolchain: 'goast', dir: 'golang/goast' },
];

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { name: null, description: null, body: content };
  const [, yaml, body] = match;
  const nameMatch = yaml.match(/^name:\s*(\S+)\s*$/m);
  // description is a YAML folded block (`description: >-\n  line one\n  line two`)
  const descMatch = yaml.match(/^description:\s*>-?\s*\n((?:[ \t].*\n?)*)/m);
  let description = null;
  if (descMatch) {
    description = descMatch[1]
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .join(' ');
  } else {
    const inlineMatch = yaml.match(/^description:\s*(.+)$/m);
    if (inlineMatch) description = inlineMatch[1].trim();
  }
  return { name: nameMatch ? nameMatch[1] : null, description, body };
}

// Returns every skill in the catalog: { slug, language, toolchain, description, hasRecipeYml,
// docPath, recipeYmlPath }.
export function listSkills() {
  const skills = [];
  for (const mod of MODULES) {
    const skillsDir = path.join(REPO_ROOT, mod.dir, 'skills');
    if (!fs.existsSync(skillsDir)) continue;
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const slug = entry.name;
      const skillDir = path.join(skillsDir, slug);
      const docPath = path.join(skillDir, 'SKILL.md');
      if (!fs.existsSync(docPath)) continue;
      const { description } = parseFrontmatter(fs.readFileSync(docPath, 'utf8'));
      const recipeYmlPath = path.join(skillDir, 'recipe.yml');
      skills.push({
        slug,
        language: mod.language,
        toolchain: mod.toolchain,
        description: description || '(no description available)',
        docPath,
        hasRecipeYml: fs.existsSync(recipeYmlPath),
        recipeYmlPath: fs.existsSync(recipeYmlPath) ? recipeYmlPath : null,
      });
    }
  }
  return skills.sort((a, b) => (a.language + a.slug).localeCompare(b.language + b.slug));
}

export function getSkillBySlug(slug) {
  return listSkills().find((s) => s.slug === slug) || null;
}

export function readSkillMarkdown(skill) {
  return fs.readFileSync(skill.docPath, 'utf8');
}

export function readSkillRecipeYml(skill) {
  if (!skill.recipeYmlPath) return null;
  return fs.readFileSync(skill.recipeYmlPath, 'utf8');
}
