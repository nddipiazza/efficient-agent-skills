const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-todo-comments');

test('reports TODO/FIXME comments with attached node type', () => {
  const input = `// TODO: refactor this\nfunction foo() {}\n/* FIXME broken */\nconst x = 1;\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output).toMatch(/found 2 marker comment/);
  expect(output).toContain('TODO @ FunctionDeclaration: TODO: refactor this');
  expect(output).toContain('FIXME @ VariableDeclaration: FIXME broken');
});

test('leaves file untouched when no marker comments exist', () => {
  const input = `// just a normal comment\nconst x = 1;\n`;
  const output = applyTransform(transform, {}, { source: input });
  expect(output.trim()).toBe(input.trim());
});
