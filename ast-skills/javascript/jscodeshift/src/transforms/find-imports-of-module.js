/**
 * find-imports-of-module
 *
 * Marks every import declaration (and, for CommonJS, every top-level `require(...)` call) that
 * references a given module specifier, plus the local names bound from it, so every place a
 * module is pulled in can be enumerated exactly - including named, default, and namespace
 * imports - without an LLM reading each file's import block and reasoning about aliasing.
 *
 * Usage: jscodeshift -t find-imports-of-module.js --moduleName=lodash src/
 */
module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const moduleName = options.moduleName;
  if (!moduleName) {
    throw new Error('find-imports-of-module requires --moduleName=<specifier>');
  }

  let count = 0;

  root
    .find(j.ImportDeclaration, { source: { value: moduleName } })
    .forEach((path) => {
      count += 1;
      const locals = path.node.specifiers.map((s) => s.local.name).join(', ');
      path.node.comments = [
        ...(path.node.comments || []),
        j.commentBlock(` found: import from '${moduleName}' bound as [${locals}] `, true, false),
      ];
    });

  root
    .find(j.CallExpression, {
      callee: { type: 'Identifier', name: 'require' },
    })
    .filter((path) => {
      const arg = path.node.arguments[0];
      return arg && (arg.type === 'StringLiteral' || arg.type === 'Literal') && arg.value === moduleName;
    })
    .forEach((path) => {
      count += 1;
      path.node.comments = [
        ...(path.node.comments || []),
        j.commentBlock(` found: require('${moduleName}') `, true, false),
      ];
    });

  return count > 0 ? root.toSource() : fileInfo.source;
};
