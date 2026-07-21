"""
find_imports_of_module
-----------------------

Finds every ``import``/``from ... import ...`` statement that references a given module
(matching the full dotted path or any submodule under it), along with the local names bound
from it - the AST-precise version of grepping for the module name, which also matches unrelated
substrings and does not resolve aliasing (``import numpy as np``) or star imports.
"""
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider


@dataclass(frozen=True)
class ImportSite:
    line: int
    bound_names: tuple[str, ...]


def _dotted_name(node: cst.BaseExpression) -> str:
    if isinstance(node, cst.Name):
        return node.value
    if isinstance(node, cst.Attribute):
        return f"{_dotted_name(node.value)}.{node.attr.value}"
    return ""


def find_imports_of_module(source: str, module_name: str) -> list[ImportSite]:
    """Return one ImportSite per import statement in ``source`` that references ``module_name``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    positions = wrapper.resolve(PositionProvider)
    sites: list[ImportSite] = []

    def matches(dotted: str) -> bool:
        return dotted == module_name or dotted.startswith(module_name + ".")

    class _Visitor(cst.CSTVisitor):
        def visit_Import(self, node: cst.Import) -> None:
            for alias in node.names:
                dotted = _dotted_name(alias.name)
                if matches(dotted):
                    bound = alias.asname.name.value if alias.asname else dotted
                    sites.append(ImportSite(line=positions[node].start.line, bound_names=(bound,)))

        def visit_ImportFrom(self, node: cst.ImportFrom) -> None:
            if node.module is None or not matches(_dotted_name(node.module)):
                return
            if isinstance(node.names, cst.ImportStar):
                sites.append(ImportSite(line=positions[node].start.line, bound_names=("*",)))
                return
            bound = tuple(
                (alias.asname.name.value if alias.asname else alias.name.value)
                for alias in node.names
            )
            sites.append(ImportSite(line=positions[node].start.line, bound_names=bound))

    wrapper.module.visit(_Visitor())
    return sites
