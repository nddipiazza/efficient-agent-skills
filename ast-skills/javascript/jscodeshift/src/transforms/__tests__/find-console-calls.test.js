const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-console-calls');

test('marks console.* calls', () => {
  const input = `console.log('hi');\nconsole.warn('careful');\nfoo();\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('found: console.log(...) call');
  expect(output).toContain('found: console.warn(...) call');
});

test('filters by method when given', () => {
  const input = `console.log('hi');\nconsole.warn('careful');\n`;
  const output = applyTransform(transform, { method: 'warn' }, { source: input });
  expect(output).not.toContain('console.log(...) call');
  expect(output).toContain('found: console.warn(...) call');
});

test('ignores shadowed local console variables', () => {
  const input = `function f(console) { console.log('shadowed'); }\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output.trim()).toBe(input.trim());
});
