"""
find_unused_imports
--------------------

Finds every imported name that is never referenced anywhere else in the module, and optionally
removes it. Uses LibCST's scope-aware metadata to count real references (not text occurrences),
so it correctly ignores the import statement's own binding site and correctly counts usages
inside nested functions, comprehensions, and f-strings.
"""
import libcst as cst
from libcst.metadata import MetadataWrapper, ScopeProvider


def find_unused_imports(source: str) -> list[str]:
    """Return the list of imported local names that are never referenced in ``source``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    scopes = wrapper.resolve(ScopeProvider)
    module_scope = next(
        (s for s in set(scopes.values()) if s.__class__.__name__ == "GlobalScope"), None
    )
    if module_scope is None:
        return []

    unused: list[str] = []
    for assignment in module_scope.assignments:
        node = assignment.node
        if not isinstance(node, (cst.Import, cst.ImportFrom, cst.ImportAlias)):
            continue
        if len(assignment.references) == 0:
            unused.append(assignment.name)
    return unused


def remove_unused_imports(source: str) -> str:
    """Return ``source`` with every unused import (or unused alias within a multi-name import)
    removed."""
    unused_names = set(find_unused_imports(source))
    if not unused_names:
        return source

    class _Remover(cst.CSTTransformer):
        def leave_Import(
            self, original_node: cst.Import, updated_node: cst.Import
        ) -> cst.RemovalSentinel | cst.Import:
            kept = [
                alias
                for alias in updated_node.names
                if (alias.evaluated_alias or alias.evaluated_name) not in unused_names
            ]
            if not kept:
                return cst.RemoveFromParent()
            if len(kept) != len(updated_node.names):
                kept[-1] = kept[-1].with_changes(comma=cst.MaybeSentinel.DEFAULT)
                return updated_node.with_changes(names=kept)
            return updated_node

        def leave_ImportFrom(
            self, original_node: cst.ImportFrom, updated_node: cst.ImportFrom
        ) -> cst.RemovalSentinel | cst.ImportFrom:
            if isinstance(updated_node.names, cst.ImportStar):
                return updated_node
            kept = [
                alias
                for alias in updated_node.names
                if (alias.evaluated_alias or alias.evaluated_name) not in unused_names
            ]
            if not kept:
                return cst.RemoveFromParent()
            if len(kept) != len(updated_node.names):
                kept[-1] = kept[-1].with_changes(comma=cst.MaybeSentinel.DEFAULT)
                return updated_node.with_changes(names=kept)
            return updated_node

    return cst.parse_module(source).visit(_Remover()).code
