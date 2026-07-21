"""
find_function_calls
--------------------

Finds every call expression that invokes a given named function (a bare-name call, e.g.
``do_thing()``, not ``obj.do_thing()``) and reports the line/column of each call site. This is
the AST-precise version of grepping for the function name, which also matches unrelated
occurrences such as string literals, comments, and attribute names that merely share the same
spelling.
"""
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider


@dataclass(frozen=True)
class CallSite:
    line: int
    column: int


class _FindCallsVisitor(cst.CSTVisitor):
    METADATA_DEPENDENCIES = (PositionProvider,)

    def __init__(self, function_name: str) -> None:
        self.function_name = function_name
        self.call_sites: list[CallSite] = []

    def visit_Call(self, node: cst.Call) -> None:
        if isinstance(node.func, cst.Name) and node.func.value == self.function_name:
            pos = self.get_metadata(PositionProvider, node).start
            self.call_sites.append(CallSite(line=pos.line, column=pos.column))


def find_function_calls(source: str, function_name: str) -> list[CallSite]:
    """Return the (line, column) of every bare-name call to ``function_name`` in ``source``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    visitor = _FindCallsVisitor(function_name)
    wrapper.visit(visitor)
    return visitor.call_sites
