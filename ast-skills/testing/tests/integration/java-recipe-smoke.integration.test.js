'use strict';

const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const RECIPE_DIR = path.join(REPO_ROOT, 'java', 'openrewrite');
const SKILLS_DIR = path.join(RECIPE_DIR, 'skills');
const FIXTURE_PROJECT = path.resolve(__dirname, '..', '..', 'fixtures', 'java', 'sample-project');

const REWRITE_JAVA_VERSION = '8.56.1';
const REWRITE_MAVEN_VERSION = '8.56.1';
const REWRITE_STATIC_ANALYSIS_VERSION = '2.11.0';

// Every openrewrite recipe class this catalog's recipe.yml files reference is namespaced under
// one of these package prefixes - map each prefix to the Maven artifact that actually provides
// it, so the smoke test can compute exactly which `-Drewrite.recipeArtifactCoordinates` a given
// recipe.yml needs without hand-maintaining a per-skill list.
const PACKAGE_TO_ARTIFACT = [
  { prefix: 'org.openrewrite.staticanalysis.', gav: `org.openrewrite.recipe:rewrite-static-analysis:${REWRITE_STATIC_ANALYSIS_VERSION}` },
  { prefix: 'org.openrewrite.maven.', gav: `org.openrewrite:rewrite-maven:${REWRITE_MAVEN_VERSION}` },
  { prefix: 'org.openrewrite.java.', gav: `org.openrewrite:rewrite-java:${REWRITE_JAVA_VERSION}` },
];

// Parses the minimal subset of recipe.yml we need: the recipe's own `name:` (used as
// activeRecipes) and every recipe class referenced anywhere in `recipeList` (each list item is
// either `- some.Recipe.Class` or `- some.Recipe.Class:` followed by indented options).
function parseRecipeYml(content) {
  const nameMatch = content.match(/^name:\s*(\S+)\s*$/m);
  if (!nameMatch) {
    throw new Error('recipe.yml has no top-level `name:` field');
  }
  const recipeClasses = [];
  const re = /^\s*-\s*([a-zA-Z0-9_.]+):?\s*$/gm;
  let match;
  while ((match = re.exec(content)) !== null) {
    recipeClasses.push(match[1]);
  }
  if (recipeClasses.length === 0) {
    throw new Error('recipe.yml has no recipeList entries');
  }
  return { name: nameMatch[1], recipeClasses };
}

function artifactCoordinatesFor(recipeClasses) {
  const gavs = new Set();
  for (const recipeClass of recipeClasses) {
    const match = PACKAGE_TO_ARTIFACT.find((p) => recipeClass.startsWith(p.prefix));
    if (!match) {
      throw new Error(`No known Maven artifact for recipe class ${recipeClass}`);
    }
    gavs.add(match.gav);
  }
  return Array.from(gavs).join(',');
}

function listDeclarativeSkills() {
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((slug) => fs.existsSync(path.join(SKILLS_DIR, slug, 'recipe.yml')))
    .sort();
}

// Copies the fixture Maven project into a scratch git repo (rewrite-maven-plugin's dryRun goal
// requires the target to be a git repo to produce a diff) and runs the real
// rewrite-maven-plugin `dryRun` goal against it with the given recipe. Returns
// { success, output } rather than throwing, so callers can assert on the failure output when a
// recipe.yml is broken (e.g. wrong option name/shape) instead of just getting a raw exec error.
function runRecipeYmlSmokeTest(slug) {
  const recipeYmlPath = path.join(SKILLS_DIR, slug, 'recipe.yml');
  const { name, recipeClasses } = parseRecipeYml(fs.readFileSync(recipeYmlPath, 'utf8'));
  const recipeArtifactCoordinates = artifactCoordinatesFor(recipeClasses);

  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), `ast-skills-java-smoke-${slug}-`));
  fs.cpSync(FIXTURE_PROJECT, scratch, { recursive: true, filter: (src) => !src.includes(`${path.sep}target`) });
  execFileSync('git', ['init', '-q'], { cwd: scratch });
  execFileSync('git', ['add', '-A'], { cwd: scratch });
  execFileSync(
    'git',
    ['-c', 'user.email=t@t.com', '-c', 'user.name=t', 'commit', '-q', '-m', 'init'],
    { cwd: scratch }
  );

  try {
    execFileSync(
      'mvn',
      [
        '-q',
        'org.openrewrite.maven:rewrite-maven-plugin:dryRun',
        `-Drewrite.configLocation=${recipeYmlPath}`,
        `-Drewrite.activeRecipes=${name}`,
        `-Drewrite.recipeArtifactCoordinates=${recipeArtifactCoordinates}`,
      ],
      { cwd: scratch, stdio: 'pipe' }
    );
    return { success: true, output: '' };
  } catch (err) {
    return { success: false, output: `${err.stdout || ''}\n${err.stderr || ''}` };
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

describe('java/openrewrite declarative recipe.yml smoke tests (real rewrite-maven-plugin dryRun)', () => {
  const slugs = listDeclarativeSkills();

  test('at least one declarative skill was discovered', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  test.each(slugs)(
    '%s: recipe.yml is a valid, runnable OpenRewrite recipe (dryRun does not crash)',
    (slug) => {
      const { success, output } = runRecipeYmlSmokeTest(slug);
      if (!success) {
        throw new Error(
          `recipe.yml for "${slug}" failed to run via rewrite-maven-plugin:dryRun:\n${output}`
        );
      }
      expect(success).toBe(true);
    },
    180000
  );
});
