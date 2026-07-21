const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-unused-imports');

test('marks unused import specifiers', () => {
  const input = `import { used, unused } from './mod';\nconsole.log(used);\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('found: unused import(s) [unused]');
});

test('removes unused imports entirely when requested', () => {
  const input = `import { used, unused } from './mod';\nconsole.log(used);\n`;
  const output = applyTransform(transform, { remove: 'true' }, { source: input });
  expect(output).toContain("import { used } from './mod';");
  expect(output).not.toContain('unused');
});

test('removes the whole import statement when nothing is used', () => {
  const input = `import { unused } from './mod';\n`;
  const output = applyTransform(transform, { remove: 'true' }, { source: input });
  expect(output.trim()).toBe('');
});

test('leaves file untouched when all imports are used', () => {
  const input = `import { used } from './mod';\nconsole.log(used);\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output.trim()).toBe(input.trim());
});
