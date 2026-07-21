"""
find_bare_except
-----------------

Finds every ``except:`` clause with no exception type at all (a "bare except" that silently
swallows every exception including ``KeyboardInterrupt`` and ``SystemExit``, regardless of what
its body does), and every except clause of any type whose body does nothing but ``pass`` (an
exception that is caught and silently discarded) - the Python analog of the Java
"find-empty-catch-blocks" skill. Unlike a text search for ``except:``, this correctly
distinguishes a genuinely bare except from one that merely has a multi-line signature, and
correctly identifies "empty" bodies regardless of comments or blank lines.
"""
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider


@dataclass(frozen=True)
class BareExceptSite:
    line: int
    kind: str  # "bare" or "empty-body"


def _is_empty_body(body: cst.BaseSuite) -> bool:
    if not isinstance(body, cst.IndentedBlock):
        return False
    statements = body.body
    if len(statements) != 1:
        return False
    line = statements[0]
    if not isinstance(line, cst.SimpleStatementLine):
        return False
    return len(line.body) == 1 and isinstance(line.body[0], cst.Pass)


def find_bare_except(source: str) -> list[BareExceptSite]:
    """Return every bare or empty-bodied ``except`` clause in ``source``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    positions = wrapper.resolve(PositionProvider)
    results: list[BareExceptSite] = []

    class _Visitor(cst.CSTVisitor):
        def visit_ExceptHandler(self, node: cst.ExceptHandler) -> None:
            pos = positions[node].start
            if node.type is None:
                results.append(BareExceptSite(line=pos.line, kind="bare"))
            elif _is_empty_body(node.body):
                results.append(BareExceptSite(line=pos.line, kind="empty-body"))

    wrapper.module.visit(_Visitor())
    return results
