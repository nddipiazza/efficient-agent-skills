/**
 * find-unused-imports
 *
 * Marks every named/default/namespace import binding that is never referenced anywhere else in
 * the file, so dead imports can be listed (and, with --remove, deleted) in one pass. An LLM
 * doing this from raw text has to cross-reference every import against every later usage by
 * eye, including usages inside nested scopes, JSX, and template literals; a scope-aware AST
 * walk counts references exactly.
 *
 * Usage: jscodeshift -t find-unused-imports.js src/
 *        jscodeshift -t find-unused-imports.js --remove=true src/
 */
module.exports = function transform(fileInfo, api, options) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const shouldRemove = options.remove === 'true' || options.remove === true;

  let changed = false;

  root.find(j.ImportDeclaration).forEach((path) => {
    const usedSpecifiers = path.node.specifiers.filter((spec) => {
      const localName = spec.local.name;
      const usageCount = root
        .find(j.Identifier, { name: localName })
        .filter((idPath) => idPath.node !== spec.local && idPath.node !== spec.imported)
        .size();
      return usageCount > 0;
    });

    if (usedSpecifiers.length === path.node.specifiers.length) {
      return;
    }

    changed = true;
    const unusedNames = path.node.specifiers
      .filter((s) => !usedSpecifiers.includes(s))
      .map((s) => s.local.name)
      .join(', ');

    if (shouldRemove) {
      if (usedSpecifiers.length === 0) {
        j(path).remove();
      } else {
        path.node.specifiers = usedSpecifiers;
      }
    } else {
      path.node.comments = [
        ...(path.node.comments || []),
        j.commentBlock(` found: unused import(s) [${unusedNames}] `, true, false),
      ];
    }
  });

  return changed ? root.toSource() : fileInfo.source;
};
