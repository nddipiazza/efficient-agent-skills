const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../rename-identifier');

test('renames declaration and references', () => {
  const input = `function oldName(x) { return x + 1; }\nconst y = oldName(2);\n`;
  const output = applyTransform(transform, { from: 'oldName', to: 'newName' }, { source: input });
  expect(output).toContain('function newName(x)');
  expect(output).toContain('const y = newName(2);');
});

test('does not rename unrelated property keys', () => {
  const input = `const obj = { oldName: 1 };\nfunction oldName() {}\noldName();\n`;
  const output = applyTransform(transform, { from: 'oldName', to: 'newName' }, { source: input });
  expect(output).toContain('const obj = { oldName: 1 };');
  expect(output).toContain('function newName() {}');
  expect(output).toContain('newName();');
});

test('leaves file untouched when identifier is absent', () => {
  const input = `const y = 1;\n`;
  const output = applyTransform(transform, { from: 'oldName', to: 'newName' }, { source: input });
  expect(output.trim()).toBe(input.trim());
});
