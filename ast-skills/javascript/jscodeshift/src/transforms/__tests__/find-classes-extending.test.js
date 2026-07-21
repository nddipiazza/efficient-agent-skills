const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-classes-extending');

test('marks classes extending the given identifier base', () => {
  const input = `class Foo extends Component {}\nclass Bar {}\n`;
  const output = applyTransform(transform, { baseName: 'Component' }, { source: input });
  expect(output).toContain('found: class extends Component');
  expect(output).not.toContain('class Bar {} */');
});

test('marks classes extending a member-expression base', () => {
  const input = `class Foo extends React.Component {}\n`;
  const output = applyTransform(transform, { baseName: 'Component' }, { source: input });
  expect(output).toContain('found: class extends Component');
});

test('leaves file untouched when nothing extends the base', () => {
  const input = `class Bar {}\n`;
  const output = applyTransform(transform, { baseName: 'Component' }, { source: input });
  expect(output.trim()).toBe(input.trim());
});
