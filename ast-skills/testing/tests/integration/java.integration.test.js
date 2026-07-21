'use strict';

const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const RECIPE_DIR = path.join(REPO_ROOT, 'java', 'openrewrite');
const FIXTURE_PROJECT = path.resolve(__dirname, '..', '..', 'fixtures', 'java', 'sample-project');
const REWRITE_JAVA_VERSION = '8.56.1';

// Copies the fixture Maven project into a scratch dir (so each test run starts from a clean
// git worktree - the rewrite-maven-plugin's dryRun goal needs the target project to be a git
// repo so it can produce a diff), then runs the real rewrite-maven-plugin `dryRun` goal against
// it with the given declarative recipe, exactly the way the skill's SKILL.md documents.
function runDeclarativeRecipe(recipeSlug, activeRecipeName) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ast-skills-java-fixture-'));
  fs.cpSync(FIXTURE_PROJECT, scratch, { recursive: true, filter: (src) => !src.includes(`${path.sep}target`) });
  execFileSync('git', ['init', '-q'], { cwd: scratch });
  execFileSync('git', ['add', '-A'], { cwd: scratch });
  execFileSync(
    'git',
    ['-c', 'user.email=t@t.com', '-c', 'user.name=t', 'commit', '-q', '-m', 'init'],
    { cwd: scratch }
  );

  const recipeYml = path.join(RECIPE_DIR, 'skills', recipeSlug, 'recipe.yml');
  execFileSync(
    'mvn',
    [
      '-q',
      'org.openrewrite.maven:rewrite-maven-plugin:dryRun',
      `-Drewrite.configLocation=${recipeYml}`,
      `-Drewrite.activeRecipes=${activeRecipeName}`,
      `-Drewrite.recipeArtifactCoordinates=org.openrewrite:rewrite-java:${REWRITE_JAVA_VERSION}`,
    ],
    { cwd: scratch, stdio: 'pipe' }
  );

  const patchPath = path.join(scratch, 'target', 'rewrite', 'rewrite.patch');
  const patch = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, 'utf8') : '';
  fs.rmSync(scratch, { recursive: true, force: true });
  return patch;
}

describe('java/openrewrite integration (real rewrite-maven-plugin dryRun against a fixture project)', () => {
  test('find-comments-by-pattern flags the real TODO comment in Widget.java', () => {
    const patch = runDeclarativeRecipe(
      'find-comments-by-pattern',
      'dev.nddipiazza.astskills.skills.FindCommentsByPattern'
    );
    expect(patch).toContain('Widget.java');
    expect(patch).toContain('TODO: replace this with a real implementation');
  }, 180000);
});
