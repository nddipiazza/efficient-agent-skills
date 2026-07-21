// Unit tests for the catalog reader: verifies it can discover skills from real SKILL.md
// frontmatter across all 4 language modules in the repo (no mocking - reads the real files).
import { listSkills, getSkillBySlug, readSkillMarkdown } from '../src/catalog.js';

describe('catalog', () => {
  test('discovers skills across all 4 language modules', () => {
    const skills = listSkills();
    const languages = new Set(skills.map((s) => s.language));
    expect(languages).toEqual(new Set(['java', 'javascript', 'python', 'golang']));
    expect(skills.length).toBeGreaterThan(50);
  });

  test('every skill has a non-empty description parsed from frontmatter', () => {
    for (const skill of listSkills()) {
      expect(skill.description).toBeTruthy();
      expect(skill.description).not.toBe('(no description available)');
    }
  });

  test('java skills report hasRecipeYml correctly', () => {
    const declarative = getSkillBySlug('find-class-usages');
    expect(declarative.hasRecipeYml).toBe(true);
    expect(declarative.recipeYmlPath).toMatch(/recipe\.yml$/);
  });

  test('javascript/python/golang skills report hasRecipeYml as false', () => {
    for (const skill of listSkills().filter((s) => s.language !== 'java')) {
      expect(skill.hasRecipeYml).toBe(false);
      expect(skill.recipeYmlPath).toBeNull();
    }
  });

  test('getSkillBySlug returns null for an unknown slug', () => {
    expect(getSkillBySlug('does-not-exist')).toBeNull();
  });

  test('readSkillMarkdown returns the raw SKILL.md content including frontmatter', () => {
    const skill = getSkillBySlug('find-class-usages');
    const md = readSkillMarkdown(skill);
    expect(md).toMatch(/^---\nname: find-class-usages\n/);
    expect(md).toContain('## Problem');
  });
});
