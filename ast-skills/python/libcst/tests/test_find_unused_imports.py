from ast_skills_libcst.find_unused_imports import find_unused_imports, remove_unused_imports


def test_finds_unused_import_names():
    src = "import os\nfrom sys import path, argv\n\nprint(path)\n"
    assert sorted(find_unused_imports(src)) == ["argv", "os"]


def test_removes_unused_imports_and_keeps_used():
    src = "import os\nfrom sys import path, argv\n\nprint(path)\n"
    out = remove_unused_imports(src)
    assert "import os" not in out
    assert "argv" not in out
    assert "from sys import path" in out
    assert "print(path)" in out


def test_no_op_when_everything_used():
    src = "import os\n\nprint(os.getcwd())\n"
    assert find_unused_imports(src) == []
    assert remove_unused_imports(src) == src
