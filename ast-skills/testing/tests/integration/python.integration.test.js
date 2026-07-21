'use strict';

const path = require('path');
const { execFileSync } = require('child_process');

const PY_MODULE_DIR = path.resolve(__dirname, '..', '..', '..', 'python', 'libcst');
const FIXTURE = path.resolve(__dirname, '..', '..', 'fixtures', 'python', 'sample.py');

function runSkill(moduleName, funcName, extraArgsRepr) {
  const script = `
import sys
sys.path.insert(0, "${path.join(PY_MODULE_DIR, 'src')}")
from ast_skills_libcst.${moduleName} import ${funcName}

with open("${FIXTURE}") as f:
    source = f.read()

result = ${funcName}(source${extraArgsRepr ? ', ' + extraArgsRepr : ''})
for site in result:
    print(site)
`;
  return execFileSync('python3', ['-c', script], { encoding: 'utf8' });
}

describe('python/libcst integration (real LibCST skills against fixture code)', () => {
  test('find_function_calls locates the real call to greet()', () => {
    const out = runSkill('find_function_calls', 'find_function_calls', '"greet"');
    expect(out).toContain('line=');
    expect(out.split('\n').filter(Boolean).length).toBeGreaterThan(0);
  });

  test('find_bare_except finds the bare except: in risky()', () => {
    const out = runSkill('find_bare_except', 'find_bare_except');
    expect(out).toContain('bare');
  });

  test('find_mutable_default_arguments flags the items=[] default', () => {
    const out = runSkill('find_mutable_default_arguments', 'find_mutable_default_arguments');
    expect(out).toContain('add_item');
    expect(out).toContain('items');
  });

  test('find_classes_extending finds Widget(Base)', () => {
    const out = runSkill('find_classes_extending', 'find_classes_extending', '"Base"');
    expect(out).toContain('Widget');
  });
});
