// Unit tests for the java/openrewrite recipe.yml parsing + artifact-coordinate mapping logic
// (the same logic used by testing/tests/integration/java-recipe-smoke.integration.test.js),
// without actually shelling out to Maven.
import yaml from 'js-yaml';
import { parseRecipeYml, artifactCoordinatesFor, applyRecipeOptions } from '../src/run-java-recipe.js';

describe('parseRecipeYml', () => {
  test('parses name and recipeList entries from a real recipe.yml', () => {
    const yml = `
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindClassUsages
displayName: Find class usages
recipeList:
  - org.openrewrite.java.search.FindTypes:
      fullyQualifiedTypeName: com.acme.Foo
`;
    const { name, recipeClasses } = parseRecipeYml(yml);
    expect(name).toBe('dev.nddipiazza.astskills.skills.FindClassUsages');
    expect(recipeClasses).toEqual(['org.openrewrite.java.search.FindTypes']);
  });

  test('throws when there is no top-level name field', () => {
    expect(() => parseRecipeYml('recipeList:\n  - org.openrewrite.java.Foo\n')).toThrow(/name/);
  });

  test('throws when recipeList has no entries', () => {
    expect(() => parseRecipeYml('name: x\nrecipeList: []\n')).toThrow(/recipeList/);
  });
});

describe('artifactCoordinatesFor', () => {
  test('maps org.openrewrite.java.* to rewrite-java', () => {
    expect(artifactCoordinatesFor(['org.openrewrite.java.search.FindTypes'])).toBe(
      'org.openrewrite:rewrite-java:8.56.1'
    );
  });

  test('maps org.openrewrite.maven.* to rewrite-maven', () => {
    expect(artifactCoordinatesFor(['org.openrewrite.maven.UpgradeDependencyVersion'])).toBe(
      'org.openrewrite:rewrite-maven:8.56.1'
    );
  });

  test('maps org.openrewrite.staticanalysis.* to rewrite-static-analysis', () => {
    expect(artifactCoordinatesFor(['org.openrewrite.staticanalysis.RemoveUnusedImports'])).toBe(
      'org.openrewrite.recipe:rewrite-static-analysis:2.11.0'
    );
  });

  test('deduplicates and joins multiple artifacts', () => {
    const gavs = artifactCoordinatesFor([
      'org.openrewrite.java.search.FindTypes',
      'org.openrewrite.java.search.FindMethods',
      'org.openrewrite.maven.UpgradeDependencyVersion',
    ]);
    expect(gavs.split(',').sort()).toEqual(
      ['org.openrewrite:rewrite-java:8.56.1', 'org.openrewrite:rewrite-maven:8.56.1'].sort()
    );
  });

  test('throws for an unknown recipe class prefix', () => {
    expect(() => artifactCoordinatesFor(['com.example.NotARealRecipe'])).toThrow(/No known Maven artifact/);
  });
});

describe('applyRecipeOptions', () => {
  const singleStepYml = `
type: specs.openrewrite.org/v1beta/recipe
name: dev.nddipiazza.astskills.skills.FindClassUsages
displayName: Find class usages
recipeList:
  - org.openrewrite.java.search.FindTypes:
      fullyQualifiedTypeName: com.acme.billing.Invoice
      checkAssignability: false
`;

  test('returns the original content unchanged when no options are given', () => {
    const { yaml: result, unmatchedKeys } = applyRecipeOptions(singleStepYml, undefined);
    expect(result).toBe(singleStepYml);
    expect(unmatchedKeys).toEqual([]);
  });

  test('overrides a placeholder option value that already exists on a recipeList step', () => {
    const { yaml: result, unmatchedKeys } = applyRecipeOptions(singleStepYml, {
      fullyQualifiedTypeName: 'org.apache.tika.parser.pdf.PDFParserConfig',
    });
    expect(unmatchedKeys).toEqual([]);
    const parsed = yaml.load(result);
    expect(parsed.recipeList[0]['org.openrewrite.java.search.FindTypes'].fullyQualifiedTypeName).toBe(
      'org.apache.tika.parser.pdf.PDFParserConfig'
    );
    // unrelated options on the same step are left untouched
    expect(parsed.recipeList[0]['org.openrewrite.java.search.FindTypes'].checkAssignability).toBe(false);
  });

  test('reports keys that do not match any existing option on any recipeList step', () => {
    const { unmatchedKeys } = applyRecipeOptions(singleStepYml, { notARealOption: 'x' });
    expect(unmatchedKeys).toEqual(['notARealOption']);
  });

  test('only overrides matching keys, leaving non-matching keys reported and others applied', () => {
    const { yaml: result, unmatchedKeys } = applyRecipeOptions(singleStepYml, {
      fullyQualifiedTypeName: 'com.example.Bar',
      bogusKey: 'y',
    });
    expect(unmatchedKeys).toEqual(['bogusKey']);
    const parsed = yaml.load(result);
    expect(parsed.recipeList[0]['org.openrewrite.java.search.FindTypes'].fullyQualifiedTypeName).toBe(
      'com.example.Bar'
    );
  });

  test('applies matching-key overrides across multiple recipeList steps, skipping bare (no-option) steps', () => {
    const multiStepYml = `
name: dev.nddipiazza.astskills.skills.FindDeprecatedApiUsage
recipeList:
  - org.openrewrite.java.search.FindDeprecatedMethods:
      ignoreMethodsWithNoImplementation: false
  - org.openrewrite.java.search.FindDeprecatedClasses
  - org.openrewrite.java.search.FindDeprecatedFields
`;
    const { yaml: result, unmatchedKeys } = applyRecipeOptions(multiStepYml, {
      ignoreMethodsWithNoImplementation: true,
    });
    expect(unmatchedKeys).toEqual([]);
    const parsed = yaml.load(result);
    expect(parsed.recipeList[0]['org.openrewrite.java.search.FindDeprecatedMethods'].ignoreMethodsWithNoImplementation).toBe(
      true
    );
    expect(parsed.recipeList[1]).toBe('org.openrewrite.java.search.FindDeprecatedClasses');
  });
});
