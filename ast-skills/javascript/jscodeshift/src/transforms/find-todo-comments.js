/**
 * find-todo-comments
 *
 * Finds every comment (line or block) whose text contains a TODO/FIXME/HACK/XXX marker and
 * reports it together with the AST node it is attached to (so callers know exactly which
 * function/class/statement the comment documents) - the structural version of grepping for
 * "TODO" that also captures *what* the comment is annotating, not just the raw text line.
 *
 * Usage: jscodeshift -t find-todo-comments.js src/ --dry --print
 */
const MARKER = /\b(TODO|FIXME|HACK|XXX)\b/;

module.exports = function transform(fileInfo, api) {
  const j = api.jscodeshift;
  const root = j(fileInfo.source);
  const results = [];

  root.find(j.Node).forEach((path) => {
    const node = path.node;
    if (!node.comments) {
      return;
    }
    node.comments.forEach((comment) => {
      const match = comment.value.match(MARKER);
      if (!match) {
        return;
      }
      results.push(`${match[1]} @ ${node.type}: ${comment.value.trim()}`);
    });
  });

  if (results.length === 0) {
    return fileInfo.source;
  }

  return `/* found ${results.length} marker comment(s):\n${results.join('\n')}\n*/\n${fileInfo.source}`;
};
