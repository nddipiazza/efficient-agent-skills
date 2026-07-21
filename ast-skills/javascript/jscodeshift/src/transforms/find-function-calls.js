/**
 * find-function-calls
 *
 * Marks every call expression that invokes a given named function (as a bare identifier call,
 * e.g. `doThing()`, not `obj.doThing()` - see find-method-calls for member-call sites) by
 * wrapping it in a `/* found *\/` leading comment, so every call site of a function can be
 * enumerated in one deterministic AST pass instead of an LLM grepping for the function name
 * (which also matches unrelated identifiers, property names, and string literals).
 *
 * Usage: jscodeshift -t find-function-calls.js --functionName=doThing src/
 */
module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const functionName = options.functionName;
  if (!functionName) {
    throw new Error('find-function-calls requires --functionName=<name>');
  }

  let count = 0;
  root
    .find(j.CallExpression, {
      callee: { type: 'Identifier', name: functionName },
    })
    .forEach((path) => {
      count += 1;
      const node = path.node;
      const existing = node.comments || [];
      node.comments = [
        ...existing,
        j.commentBlock(` found: call to ${functionName} `, true, false),
      ];
    });

  return count > 0 ? root.toSource() : fileInfo.source;
};
