const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../list-exported-api-surface');

test('marks named exports, re-exports, and default export', () => {
  const input = `const bar = 1;\nexport function foo() {}\nexport { bar };\nexport default class Baz {}\nfunction hidden() {}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('found: exported API surface (named declaration)');
  expect(output).toContain('found: exported API surface (re-export: bar)');
  expect(output).toContain('found: exported API surface (default export)');
  expect(output).not.toMatch(/found.*hidden/);
});

test('leaves file untouched when nothing is exported', () => {
  const input = `function hidden() {}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output.trim()).toBe(input.trim());
});
