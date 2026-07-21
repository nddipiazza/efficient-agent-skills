from ast_skills_libcst.find_imports_of_module import find_imports_of_module


def test_finds_plain_import_with_alias():
    src = "import numpy as np\n"
    sites = find_imports_of_module(src, "numpy")
    assert sites[0].bound_names == ("np",)


def test_finds_from_import_multiple_names():
    src = "from os import path, getcwd\n"
    sites = find_imports_of_module(src, "os")
    assert sites[0].bound_names == ("path", "getcwd")


def test_ignores_unrelated_modules():
    src = "import json\n"
    assert find_imports_of_module(src, "os") == []
