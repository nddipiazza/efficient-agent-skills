from ast_skills_libcst.find_todo_comments import find_todo_comments


def test_finds_todo_and_fixme_markers():
    src = "# TODO: refactor this\ndef foo():\n    pass\n\nx = 1  # FIXME broken\n"
    results = find_todo_comments(src)
    assert [(r.line, r.marker) for r in results] == [(1, "TODO"), (5, "FIXME")]


def test_no_markers_returns_empty():
    src = "# just a normal comment\nx = 1\n"
    assert find_todo_comments(src) == []
