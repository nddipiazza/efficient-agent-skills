'use strict';

const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const JS_MODULE_DIR = path.resolve(__dirname, '..', '..', '..', 'javascript', 'jscodeshift');
const FIXTURE = path.resolve(__dirname, '..', '..', 'fixtures', 'javascript', 'sample.js');

function runTransform(transformRelPath, extraArgs, fixturePath = FIXTURE) {
  const transformPath = path.join(JS_MODULE_DIR, 'src', 'transforms', transformRelPath);
  const jscodeshiftBin = path.join(JS_MODULE_DIR, 'node_modules', '.bin', 'jscodeshift');
  const args = ['-t', transformPath, ...extraArgs, '--dry', '--print', fixturePath];
  return execFileSync(jscodeshiftBin, args, { encoding: 'utf8', cwd: JS_MODULE_DIR });
}

describe('javascript/jscodeshift integration (real jscodeshift CLI against fixture code)', () => {
  beforeAll(() => {
    const nodeModules = path.join(JS_MODULE_DIR, 'node_modules');
    if (!fs.existsSync(nodeModules)) {
      execFileSync('npm', ['install'], { cwd: JS_MODULE_DIR, stdio: 'inherit' });
    }
  });

  test('find-function-calls locates the real call to greet()', () => {
    const out = runTransform('find-function-calls.js', ['--functionName=greet']);
    expect(out).toContain('found: call to greet');
  });

  test('find-todo-comments locates the TODO in the fixture', () => {
    const out = runTransform('find-todo-comments.js', []);
    expect(out.toLowerCase()).toContain('todo');
    expect(out).toContain('replace this with a real implementation');
  });

  test('find-classes-extending finds Widget extends Base', () => {
    const out = runTransform('find-classes-extending.js', ['--baseName=Base']);
    expect(out).toContain('found: class extends Base');
  });

  test('find-console-calls finds the console.log call', () => {
    const out = runTransform('find-console-calls.js', []);
    expect(out).toContain('found: console.log(...) call');
  });
});
