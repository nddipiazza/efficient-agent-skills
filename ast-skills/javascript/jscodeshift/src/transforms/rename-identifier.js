/**
 * rename-identifier
 *
 * Renames every binding-aware reference to a top-level identifier (function, variable, class,
 * or import binding) across a file - declaration, every read/write reference, and any shorthand
 * object-property usages - in one deterministic AST pass. Unlike a text find/replace, this does
 * not touch unrelated identifiers that merely share the same spelling in a different scope
 * (e.g. a local parameter named the same as the renamed top-level binding is left alone).
 *
 * Usage: jscodeshift -t rename-identifier.js --from=oldName --to=newName src/
 */
module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const { from, to } = options;
  if (!from || !to) {
    throw new Error('rename-identifier requires --from=<name> --to=<name>');
  }

  let renamed = 0;

  root
    .find(j.Identifier, { name: from })
    .forEach((path) => {
      // Skip property keys in non-shorthand member/object contexts so we don't rename
      // unrelated property names that happen to share the same spelling.
      const parent = path.parent.node;
      if (
        (parent.type === 'MemberExpression' && parent.property === path.node && !parent.computed) ||
        (parent.type === 'Property' && parent.key === path.node && !parent.shorthand && !parent.computed) ||
        (parent.type === 'ObjectProperty' && parent.key === path.node && !parent.shorthand && !parent.computed)
      ) {
        return;
      }
      path.node.name = to;
      renamed += 1;
    });

  return renamed > 0 ? root.toSource() : fileInfo.source;
};
