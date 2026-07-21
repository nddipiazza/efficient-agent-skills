/**
 * list-exported-api-surface
 *
 * Marks every declaration that is part of a module's exported public API surface: named exports
 * (`export const/function/class X`), re-exports (`export { X }`), and the default export - so the
 * whole API surface of a module can be enumerated in one pass. This is the ESM analog of the Java
 * "list-public-api-surface" skill: reachability here means "importable by another module", which
 * requires tracing export statements and specifiers rather than reading `public`/`private`
 * keywords.
 *
 * Usage: jscodeshift -t list-exported-api-surface.js src/
 */
module.exports = function transform(fileInfo, api) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  let count = 0;

  const mark = (path, label) => {
    count += 1;
    path.node.comments = [
      ...(path.node.comments || []),
      j.commentBlock(` found: exported API surface (${label}) `, true, false),
    ];
  };

  root.find(j.ExportNamedDeclaration).forEach((path) => {
    if (path.node.declaration) {
      mark(path, 'named declaration');
    } else if (path.node.specifiers && path.node.specifiers.length > 0) {
      const names = path.node.specifiers.map((s) => s.exported.name).join(', ');
      mark(path, `re-export: ${names}`);
    }
  });

  root.find(j.ExportDefaultDeclaration).forEach((path) => {
    mark(path, 'default export');
  });

  return count > 0 ? root.toSource() : fileInfo.source;
};
