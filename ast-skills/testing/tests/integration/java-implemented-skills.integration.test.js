'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const JAVA_MODULE_DIR = path.resolve(__dirname, '..', '..', '..', 'java', 'openrewrite');

describe('java/openrewrite implemented (custom Recipe) skills', () => {
  // The 4 "implemented" skills (FindEmptyCatchBlocks, FindInheritedFieldsOfType,
  // ListPublicApiSurface, ListReferencedTypes) are custom org.openrewrite.test.RewriteTest-based
  // JUnit tests that already exercise the real Recipe class end-to-end against realistic Java
  // source snippets (not mocked) - this is the Java equivalent of the Jest/pytest/go-test suites
  // that back the JS/Python/Go skills. Running the real `mvn test` here (rather than
  // re-implementing equivalent assertions in JS) keeps a single source of truth and folds the
  // module's own test results into `npm test` at the repo root of the harness.
  test('mvn test passes (custom Recipe unit tests for all implemented skills)', () => {
    execFileSync('mvn', ['-q', 'test'], { cwd: JAVA_MODULE_DIR, stdio: 'pipe' });
  }, 180000);
});
