from ast_skills_libcst.find_bare_except import find_bare_except


def test_finds_bare_except_and_empty_body_except():
    src = (
        "try:\n    do_thing()\nexcept:\n    pass\n\n"
        "try:\n    do_other()\nexcept ValueError:\n    pass\n\n"
        "try:\n    do_third()\nexcept KeyError as e:\n    log(e)\n"
    )
    results = find_bare_except(src)
    kinds = [(r.line, r.kind) for r in results]
    assert (3, "bare") in kinds
    assert (8, "empty-body") in kinds
    assert len(kinds) == 2


def test_no_swallowed_exceptions_returns_empty():
    src = "try:\n    do_thing()\nexcept ValueError as e:\n    log(e)\n"
    assert find_bare_except(src) == []
