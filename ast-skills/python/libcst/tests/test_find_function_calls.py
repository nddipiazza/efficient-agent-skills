from ast_skills_libcst.find_function_calls import find_function_calls


def test_finds_bare_name_calls():
    src = "do_thing()\ndo_other()\nx = do_thing(1, 2)\n"
    sites = find_function_calls(src, "do_thing")
    assert [s.line for s in sites] == [1, 3]


def test_returns_empty_when_not_called():
    src = "do_other()\n"
    assert find_function_calls(src, "do_thing") == []
