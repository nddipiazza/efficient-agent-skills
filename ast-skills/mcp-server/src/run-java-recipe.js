// Runs a declarative java/openrewrite recipe.yml against an arbitrary target Maven project,
// using the real `rewrite-maven-plugin`. This is the one skill category whose invocation is
// fully data-driven (recipe class names + option shape live entirely in recipe.yml), so it's the
// only skill category the MCP server can execute generically today - see README.md for why
// JavaScript/Python/Go skills are exposed as documentation (`get_skill`) rather than direct
// execution.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import yaml from 'js-yaml';

const execFileAsync = promisify(execFile);

const REWRITE_JAVA_VERSION = '8.56.1';
const REWRITE_MAVEN_VERSION = '8.56.1';
const REWRITE_STATIC_ANALYSIS_VERSION = '2.11.0';

// Maps the package prefix of a recipe class referenced in recipe.yml to the Maven artifact
// (GAV) that provides it, so callers don't need to hand-maintain a per-skill artifact list.
const PACKAGE_TO_ARTIFACT = [
  { prefix: 'org.openrewrite.staticanalysis.', gav: `org.openrewrite.recipe:rewrite-static-analysis:${REWRITE_STATIC_ANALYSIS_VERSION}` },
  { prefix: 'org.openrewrite.maven.', gav: `org.openrewrite:rewrite-maven:${REWRITE_MAVEN_VERSION}` },
  { prefix: 'org.openrewrite.java.', gav: `org.openrewrite:rewrite-java:${REWRITE_JAVA_VERSION}` },
];

export function parseRecipeYml(content) {
  const nameMatch = content.match(/^name:\s*(\S+)\s*$/m);
  if (!nameMatch) throw new Error('recipe.yml has no top-level `name:` field');
  const recipeClasses = [];
  const re = /^\s*-\s*([a-zA-Z0-9_.]+):?\s*$/gm;
  let match;
  while ((match = re.exec(content)) !== null) recipeClasses.push(match[1]);
  if (recipeClasses.length === 0) throw new Error('recipe.yml has no recipeList entries');
  return { name: nameMatch[1], recipeClasses };
}

// Every checked-in recipe.yml ships with illustrative placeholder option values (e.g.
// `fullyQualifiedTypeName: com.acme.billing.Invoice`) so it's readable as documentation. To
// actually run a skill against a real target, those placeholders must be overridden with the
// real symbol(s) the caller cares about (e.g. the actual class/method under investigation).
// This merges `options` (a flat { key: value } map) into every recipeList step that already
// declares a matching key, leaving everything else (recipe class choice, unrelated options)
// untouched. It never invents new option keys on a step that didn't already have them, so a
// typo'd option name fails loudly (via `unmatchedKeys` below) instead of silently doing nothing.
export function applyRecipeOptions(recipeYmlContent, options) {
  const doc = yaml.load(recipeYmlContent);
  if (!doc || !Array.isArray(doc.recipeList)) {
    throw new Error('recipe.yml has no top-level `recipeList` array');
  }
  if (!options || Object.keys(options).length === 0) {
    return { yaml: recipeYmlContent, unmatchedKeys: [] };
  }
  const remainingKeys = new Set(Object.keys(options));
  for (const step of doc.recipeList) {
    if (step === null || typeof step !== 'object') continue; // e.g. a bare recipe class with no options
    for (const recipeClass of Object.keys(step)) {
      const stepOptions = step[recipeClass];
      if (!stepOptions || typeof stepOptions !== 'object') continue;
      for (const key of Object.keys(options)) {
        if (Object.prototype.hasOwnProperty.call(stepOptions, key)) {
          stepOptions[key] = options[key];
          remainingKeys.delete(key);
        }
      }
    }
  }
  return { yaml: yaml.dump(doc), unmatchedKeys: Array.from(remainingKeys) };
}

export function artifactCoordinatesFor(recipeClasses) {
  const gavs = new Set();
  for (const recipeClass of recipeClasses) {
    const found = PACKAGE_TO_ARTIFACT.find((p) => recipeClass.startsWith(p.prefix));
    if (!found) throw new Error(`No known Maven artifact for recipe class ${recipeClass}`);
    gavs.add(found.gav);
  }
  return Array.from(gavs).join(',');
}

// mode: 'dryRun' (produces a diff, does not modify files) or 'run' (applies changes in place).
// targetProjectDir must be a git working tree (rewrite-maven-plugin requires it for dryRun).
// options: optional flat { key: value } map overriding the recipe's placeholder option values
// (e.g. { fullyQualifiedTypeName: 'org.apache.tika.parser.pdf.PDFParserConfig' }) - see
// applyRecipeOptions() above. Without this, every run would search for whatever example
// placeholder happens to be checked into the skill's recipe.yml, which is useless for a real
// investigation.
export async function runJavaRecipe({ recipeYmlPath, targetProjectDir, mode = 'dryRun', options }) {
  if (!fs.existsSync(recipeYmlPath)) {
    throw new Error(`recipe.yml not found: ${recipeYmlPath}`);
  }
  if (!fs.existsSync(path.join(targetProjectDir, 'pom.xml'))) {
    throw new Error(`targetProjectDir does not look like a Maven project (no pom.xml): ${targetProjectDir}`);
  }
  const originalContent = fs.readFileSync(recipeYmlPath, 'utf8');
  const { name, recipeClasses } = parseRecipeYml(originalContent);
  const recipeArtifactCoordinates = artifactCoordinatesFor(recipeClasses);
  const goal = mode === 'run' ? 'run' : 'dryRun';

  const { yaml: effectiveYaml, unmatchedKeys } = applyRecipeOptions(originalContent, options);
  if (options && unmatchedKeys.length > 0) {
    return {
      success: false,
      activeRecipe: name,
      goal,
      stdout: '',
      stderr:
        `options key(s) [${unmatchedKeys.join(', ')}] did not match any existing option on any recipeList step in ` +
        `${recipeYmlPath}. Call get_skill to see the exact option names this skill's recipe.yml expects, then retry ` +
        'with the correct key(s).',
    };
  }

  // Never mutate the checked-in recipe.yml: write the resolved (options-applied) recipe to a
  // temp file and point rewrite-maven-plugin at that instead.
  const configLocation =
    options && Object.keys(options).length > 0
      ? path.join(os.tmpdir(), `ast-skills-recipe-${crypto.randomUUID()}.yml`)
      : recipeYmlPath;
  if (configLocation !== recipeYmlPath) {
    fs.writeFileSync(configLocation, effectiveYaml, 'utf8');
  }

  // rewrite-maven-plugin runs with `-q`, which also swallows the WARNING lines that report
  // *which files matched* - without reading the patch file ourselves, a caller would see
  // `success: true` with empty stdout even when real matches were found. Clear out any stale
  // patch from a previous invocation first so we don't attribute an old result to this run.
  const patchPath = path.join(targetProjectDir, 'target', 'rewrite', 'rewrite.patch');
  fs.rm(patchPath, { force: true }, () => {});

  try {
    const { stdout, stderr } = await execFileAsync(
      'mvn',
      [
        '-q',
        `org.openrewrite.maven:rewrite-maven-plugin:${goal}`,
        `-Drewrite.configLocation=${configLocation}`,
        `-Drewrite.activeRecipes=${name}`,
        `-Drewrite.recipeArtifactCoordinates=${recipeArtifactCoordinates}`,
      ],
      { cwd: targetProjectDir, maxBuffer: 20 * 1024 * 1024 }
    );
    const patch = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, 'utf8') : null;
    return {
      success: true,
      activeRecipe: name,
      goal,
      stdout,
      stderr,
      patch,
      matched: patch !== null,
    };
  } catch (err) {
    return {
      success: false,
      activeRecipe: name,
      goal,
      stdout: err.stdout || '',
      stderr: err.stderr || String(err),
    };
  } finally {
    if (configLocation !== recipeYmlPath) {
      fs.rm(configLocation, { force: true }, () => {});
    }
  }
}
