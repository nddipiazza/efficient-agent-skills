"""
find_todo_comments
-------------------

Finds every comment whose text contains a TODO/FIXME/HACK/XXX marker and reports the line number
and the raw text - the structural version of grepping for "TODO" that walks the comment trivia
attached to the CST (so it can be extended to report which statement each comment documents,
unlike a bare text search across the file).
"""
import re
from dataclasses import dataclass

import libcst as cst
from libcst.metadata import MetadataWrapper, PositionProvider

MARKER = re.compile(r"\b(TODO|FIXME|HACK|XXX)\b")


@dataclass(frozen=True)
class MarkerComment:
    line: int
    marker: str
    text: str


def find_todo_comments(source: str) -> list[MarkerComment]:
    """Return every TODO/FIXME/HACK/XXX marker comment found in ``source``."""
    wrapper = MetadataWrapper(cst.parse_module(source))
    positions = wrapper.resolve(PositionProvider)
    results: list[MarkerComment] = []

    class _Visitor(cst.CSTVisitor):
        def visit_Comment(self, node: cst.Comment) -> None:
            match = MARKER.search(node.value)
            if not match:
                return
            pos = positions[node].start
            results.append(MarkerComment(line=pos.line, marker=match.group(1), text=node.value))

    wrapper.module.visit(_Visitor())
    return results
