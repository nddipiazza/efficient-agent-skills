"""
rename_identifier
------------------

Renames every reference bound to a given module-level name (function, class, or variable)
throughout a module, using LibCST's scope-aware metadata to correctly distinguish "the same
binding, referenced anywhere including inside nested functions" from "an unrelated local name
that merely happens to share the same spelling" (e.g. a parameter or a local variable that
shadows the module-level name inside some function). Round-trips through LibCST's Concrete
Syntax Tree, so all original formatting, comments, and whitespace are preserved exactly except
for the renamed tokens.
"""
import libcst as cst
from libcst.metadata import MetadataWrapper, ScopeProvider


def rename_identifier(source: str, old_name: str, new_name: str) -> str:
    """Rename every reference to the module-scope binding of ``old_name`` to ``new_name``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    scopes = wrapper.resolve(ScopeProvider)

    module_scope = next(
        (s for s in set(scopes.values()) if s.__class__.__name__ == "GlobalScope"), None
    )
    if module_scope is None or old_name not in module_scope:
        return wrapper.module.code

    global_assignments = set(module_scope[old_name])

    class _Renamer(cst.CSTTransformer):
        def leave_Name(self, original_node: cst.Name, updated_node: cst.Name) -> cst.Name:
            if original_node.value != old_name:
                return updated_node
            local_scope = scopes.get(original_node)
            if local_scope is None or old_name not in local_scope:
                return updated_node
            if set(local_scope[old_name]) & global_assignments:
                return updated_node.with_changes(value=new_name)
            return updated_node

    new_module = wrapper.module.visit(_Renamer())
    return new_module.code
