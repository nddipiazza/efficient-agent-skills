/**
 * find-console-calls
 *
 * Marks every call to `console.*` (`console.log`, `console.debug`, `console.warn`, etc.), the
 * AST-precise version of grepping for "console." that correctly ignores unrelated identifiers
 * named `console` (e.g. a local variable shadowing the global) because it resolves the callee as
 * a real MemberExpression on an Identifier named `console`, not a raw text match.
 *
 * Usage: jscodeshift -t find-console-calls.js src/
 */
module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const method = options.method; // optional: restrict to e.g. --method=log

  let count = 0;
  root
    .find(j.CallExpression, {
      callee: {
        type: 'MemberExpression',
        object: { type: 'Identifier', name: 'console' },
      },
    })
    .filter((path) => !method || path.node.callee.property.name === method)
    .filter((path) => !path.scope.lookup('console'))
    .forEach((path) => {
      count += 1;
      path.node.comments = [
        ...(path.node.comments || []),
        j.commentBlock(` found: console.${path.node.callee.property.name}(...) call `, true, false),
      ];
    });

  return count > 0 ? root.toSource() : fileInfo.source;
};
