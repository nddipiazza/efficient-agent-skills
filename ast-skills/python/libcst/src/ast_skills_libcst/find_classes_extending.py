"""
find_classes_extending
------------------------

Finds every class definition whose base list includes a given name (matching either a bare name
base, e.g. ``class Foo(Base):``, or the final attribute of a dotted base, e.g.
``class Foo(myapp.Base):``) - the AST-precise version of grepping for "(BaseName" that correctly
ignores unrelated text occurrences of the base name elsewhere in the file and correctly handles
multiple inheritance and keyword arguments in the base list (e.g. ``metaclass=...``).
"""
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider


@dataclass(frozen=True)
class ClassSite:
    line: int
    class_name: str


def _base_name(node: cst.BaseExpression) -> str:
    if isinstance(node, cst.Name):
        return node.value
    if isinstance(node, cst.Attribute):
        return node.attr.value
    return ""


def find_classes_extending(source: str, base_name: str) -> list[ClassSite]:
    """Return every class definition in ``source`` whose base list includes ``base_name``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    positions = wrapper.resolve(PositionProvider)
    results: list[ClassSite] = []

    class _Visitor(cst.CSTVisitor):
        def visit_ClassDef(self, node: cst.ClassDef) -> None:
            for arg in node.bases:
                if _base_name(arg.value) == base_name:
                    pos = positions[node].start
                    results.append(ClassSite(line=pos.line, class_name=node.name.value))
                    break

    wrapper.module.visit(_Visitor())
    return results
