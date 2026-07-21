const { applyTransform } = require('jscodeshift/src/testUtils');
const transform = require('../find-imports-of-module');

test('marks import declarations from the given module', () => {
  const input = `import { debounce, throttle } from 'lodash';\nimport React from 'react';\n`;
  const output = applyTransform(transform, { moduleName: 'lodash' }, { source: input });
  expect(output).toContain("found: import from 'lodash' bound as [debounce, throttle]");
  expect(output).not.toContain("found: import from 'react'");
});

test('marks require calls of the given module', () => {
  const input = `const lodash = require('lodash');\n`;
  const output = applyTransform(transform, { moduleName: 'lodash' }, { source: input });
  expect(output).toContain("found: require('lodash')");
});

test('leaves file untouched when module is not referenced', () => {
  const input = `import React from 'react';\n`;
  const output = applyTransform(transform, { moduleName: 'lodash' }, { source: input });
  expect(output.trim()).toBe(input.trim());
});
