'use strict';

const fs = require('fs');
const path = require('path');
const {
  listModules,
  listSkillDirs,
  readSkillDoc,
  extractRelativeLinks,
  REQUIRED_SECTIONS,
  NUMBERING_PREFIX_RE,
} = require('../../src/catalog');

describe('skill catalog structure', () => {
  const modules = listModules();

  test.each(modules.map((m) => [`${m.language}/${m.toolchain}`, m]))(
    '%s has a skills/ directory with at least one skill',
    (_name, mod) => {
      expect(fs.existsSync(mod.absDir)).toBe(true);
      const skills = listSkillDirs(mod.absDir);
      expect(skills.length).toBeGreaterThan(0);
    }
  );

  for (const mod of modules) {
    describe(`${mod.language}/${mod.toolchain} skills`, () => {
      const skills = listSkillDirs(mod.absDir);

      test.each(skills.map((s) => [s.slug, s]))(
        '%s: slug has no numbering prefix',
        (_slug, skill) => {
          expect(skill.slug).not.toMatch(NUMBERING_PREFIX_RE);
          // kebab-case only
          expect(skill.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        }
      );

      test.each(skills.map((s) => [s.slug, s]))(
        '%s: has a SKILL.md with valid frontmatter and all required sections',
        (_slug, skill) => {
          const doc = readSkillDoc(skill.absDir);
          expect(doc).not.toBeNull();
          // Claude Code / Codex CLI compatible YAML frontmatter: `---\nname: ...\ndescription: ...\n---`
          expect(doc.content).toMatch(/^---\nname: [a-z0-9-]+\ndescription:/);
          expect(doc.content).toMatch(/^name: ([a-z0-9-]+)\n/m);
          const nameMatch = doc.content.match(/^name: ([a-z0-9-]+)\n/m);
          expect(nameMatch[1]).toBe(skill.slug);
          // body (after frontmatter) still starts with an H1 title
          const body = doc.content.replace(/^---\n[\s\S]*?\n---\n/, '');
          expect(body.trimStart()).toMatch(/^# /);
          for (const section of REQUIRED_SECTIONS) {
            expect(doc.content).toContain(section);
          }
          // no leftover fixed-count / numbering language
          expect(doc.content).not.toMatch(/\b\d+\s+skills\b/i);
        }
      );

      test.each(skills.map((s) => [s.slug, s]))(
        '%s: SKILL.md relative links resolve to real files',
        (_slug, skill) => {
          const doc = readSkillDoc(skill.absDir);
          if (!doc) return;
          const links = extractRelativeLinks(doc.content);
          for (const link of links) {
            const resolved = path.resolve(skill.absDir, link);
            expect(fs.existsSync(resolved)).toBe(true);
          }
        }
      );
    });
  }

  test.each(modules.map((m) => [`${m.language}/${m.toolchain}`, m]))(
    '%s README indexes every skill directory',
    (_name, mod) => {
      const readmePath = path.join(mod.absDir, 'README.md');
      expect(fs.existsSync(readmePath)).toBe(true);
      const readme = fs.readFileSync(readmePath, 'utf8');
      expect(readme).not.toMatch(/\b\d+\s+skills\s+(documented|total)\b/i);

      const skills = listSkillDirs(mod.absDir);
      for (const skill of skills) {
        expect(readme).toContain(`skills/${skill.slug})`);
      }
    }
  );

  test('top-level README has no numbered skill-slug pattern', () => {
    const readme = fs.readFileSync(
      path.join(__dirname, '..', '..', '..', 'README.md'),
      'utf8'
    );
    expect(readme).not.toMatch(/<NN>-/);
  });
});
