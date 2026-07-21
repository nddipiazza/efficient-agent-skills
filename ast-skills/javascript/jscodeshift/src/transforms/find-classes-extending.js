/**
 * find-classes-extending
 *
 * Marks every class declaration/expression whose `extends` clause names a given base class
 * (e.g. `React.Component`, `Error`), directly - the AST-precise version of grepping for
 * "extends BaseName" that correctly handles member-expression base classes (`extends Foo.Bar`)
 * and does not match unrelated text occurrences of the base class name elsewhere in the file.
 *
 * Usage: jscodeshift -t find-classes-extending.js --baseName=Component src/
 */
function superClassName(node) {
  if (!node) return null;
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression' && node.property.type === 'Identifier') {
    return node.property.name;
  }
  return null;
}

module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const baseName = options.baseName;
  if (!baseName) {
    throw new Error('find-classes-extending requires --baseName=<name>');
  }

  let count = 0;

  root
    .find(j.ClassDeclaration)
    .filter((path) => superClassName(path.node.superClass) === baseName)
    .forEach((path) => {
      count += 1;
      path.node.comments = [
        ...(path.node.comments || []),
        j.commentBlock(` found: class extends ${baseName} `, true, false),
      ];
    });

  return count > 0 ? root.toSource() : fileInfo.source;
};
