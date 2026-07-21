from ast_skills_libcst.find_classes_extending import find_classes_extending


def test_finds_direct_and_dotted_base():
    src = "class Foo(Base):\n    pass\n\nclass Bar(myapp.Base):\n    pass\n\nclass Baz:\n    pass\n"
    results = find_classes_extending(src, "Base")
    assert [r.class_name for r in results] == ["Foo", "Bar"]


def test_finds_base_among_multiple_inheritance():
    src = "class Qux(Foo, Base, metaclass=type):\n    pass\n"
    results = find_classes_extending(src, "Base")
    assert [r.class_name for r in results] == ["Qux"]


def test_no_matches_returns_empty():
    src = "class Baz:\n    pass\n"
    assert find_classes_extending(src, "Base") == []
