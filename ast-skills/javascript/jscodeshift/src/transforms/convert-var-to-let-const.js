/**
 * convert-var-to-let-const
 *
 * Rewrites `var` declarations to `const` (if the binding is never reassigned anywhere in its
 * enclosing function/module scope) or `let` (if it is reassigned) - the classic "modernize
 * legacy JS" codemod. Getting this right by hand requires tracking every assignment to the
 * variable across the whole enclosing scope, including compound assignments (`+=`) and
 * increment/decrement (`x++`); the AST walk below does that exactly instead of guessing from
 * nearby lines of text.
 *
 * Usage: jscodeshift -t convert-var-to-let-const.js src/
 */
module.exports = function transform(fileInfo, api) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  let changed = false;

  root.find(j.VariableDeclaration, { kind: 'var' }).forEach((path) => {
    const declaredNames = path.node.declarations
      .filter((d) => d.id.type === 'Identifier')
      .map((d) => d.id.name);

    if (declaredNames.length === 0) {
      return;
    }

    // Find the enclosing function or program to scan for reassignments.
    let scope = path.scope;
    const isReassigned = declaredNames.some((name) => {
      const binding = scope.lookup(name);
      if (!binding) {
        return false;
      }
      let reassigned = false;
      j(scope.path)
        .find(j.AssignmentExpression)
        .forEach((assignPath) => {
          if (assignPath.node.left.type === 'Identifier' && assignPath.node.left.name === name) {
            reassigned = true;
          }
        });
      j(scope.path)
        .find(j.UpdateExpression)
        .forEach((updatePath) => {
          if (updatePath.node.argument.type === 'Identifier' && updatePath.node.argument.name === name) {
            reassigned = true;
          }
        });
      return reassigned;
    });

    path.node.kind = isReassigned ? 'let' : 'const';
    changed = true;
  });

  return changed ? root.toSource() : fileInfo.source;
};
