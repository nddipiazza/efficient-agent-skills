from ast_skills_libcst.find_mutable_default_arguments import find_mutable_default_arguments


def test_finds_list_dict_set_and_constructor_defaults():
    src = (
        "def f(x, items=[]):\n    pass\n\n"
        "def g(x, items=None):\n    pass\n\n"
        "def h(*, cache=dict()):\n    pass\n\n"
        "def i(x, y=1):\n    pass\n"
    )
    results = find_mutable_default_arguments(src)
    assert [(r.function_name, r.parameter_name) for r in results] == [
        ("f", "items"),
        ("h", "cache"),
    ]


def test_no_mutable_defaults_returns_empty():
    src = "def f(x=1, y=None):\n    pass\n"
    assert find_mutable_default_arguments(src) == []
