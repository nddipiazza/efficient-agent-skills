const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-function-calls');

test('marks calls to the named function', () => {
  const input = `
doThing();
doOtherThing();
const x = doThing(1, 2);
`;
  const output = applyTransform(transform, { functionName: 'doThing' }, { source: input });
  expect(output).toContain('/* found: call to doThing */\ndoThing();');
  expect(output).toContain('const x = /* found: call to doThing */\ndoThing(1, 2);');
  expect(output).not.toContain('found: call to doThing */\ndoOtherThing');
});

test('leaves file untouched when function is never called', () => {
  const input = `doOtherThing();\n`;
  const output = applyTransform(transform, { functionName: 'doThing' }, { source: input });
  expect(output.trim()).toBe(input.trim());
});
