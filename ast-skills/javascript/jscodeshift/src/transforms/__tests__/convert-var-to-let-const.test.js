const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../convert-var-to-let-const');

test('converts a never-reassigned var to const', () => {
  const input = `function f() {\n  var x = 1;\n  return x;\n}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('const x = 1;');
});

test('converts a reassigned var to let', () => {
  const input = `function f() {\n  var x = 1;\n  x = 2;\n  return x;\n}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('let x = 1;');
});

test('converts a var incremented with ++ to let', () => {
  const input = `function f() {\n  var x = 0;\n  x++;\n  return x;\n}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toContain('let x = 0;');
});

test('leaves file untouched when there are no var declarations', () => {
  const input = `function f() {\n  const x = 1;\n  return x;\n}\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output.trim()).toBe(input.trim());
});
