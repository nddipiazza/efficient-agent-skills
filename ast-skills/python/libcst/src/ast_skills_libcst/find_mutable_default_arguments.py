"""
find_mutable_default_arguments
--------------------------------

Finds every function/method parameter whose default value is a mutable literal (``[]``, ``{}``,
``set()``, or a ``list()``/``dict()``/``set()`` call) - the classic Python footgun where the
default is evaluated once at function-definition time and shared across every call that doesn't
explicitly override it. An LLM has to recognize every literal/constructor spelling of "empty
mutable" by eye across every function signature in a file; this AST walk enumerates every
parameter default expression exactly and checks its shape.
"""
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider

_MUTABLE_CALLS = {"list", "dict", "set"}


def _is_mutable_default(node: cst.BaseExpression) -> bool:
    if isinstance(node, (cst.List, cst.Dict, cst.Set)):
        return True
    if isinstance(node, cst.Call) and isinstance(node.func, cst.Name):
        return node.func.value in _MUTABLE_CALLS
    return False


@dataclass(frozen=True)
class MutableDefaultSite:
    line: int
    function_name: str
    parameter_name: str


def find_mutable_default_arguments(source: str) -> list[MutableDefaultSite]:
    """Return every parameter with a mutable default value in ``source``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    positions = wrapper.resolve(PositionProvider)
    results: list[MutableDefaultSite] = []

    class _Visitor(cst.CSTVisitor):
        def visit_FunctionDef(self, node: cst.FunctionDef) -> None:
            for param in node.params.params + node.params.kwonly_params:
                if param.default is not None and _is_mutable_default(param.default):
                    pos = positions[node].start
                    results.append(
                        MutableDefaultSite(
                            line=pos.line,
                            function_name=node.name.value,
                            parameter_name=param.name.value,
                        )
                    )

    wrapper.module.visit(_Visitor())
    return results
