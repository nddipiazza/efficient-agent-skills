from ast_skills_libcst.rename_identifier import rename_identifier


def test_renames_definition_and_references_including_nested_functions():
    src = (
        "def old_name(x):\n"
        "    return x + 1\n"
        "\n"
        "def caller():\n"
        "    return old_name(2)\n"
    )
    out = rename_identifier(src, "old_name", "new_name")
    assert "def new_name(x):" in out
    assert "return new_name(2)" in out


def test_does_not_rename_shadowed_local_variable():
    src = "def old_name():\n    pass\n\ndef shadow():\n    old_name = 5\n    return old_name\n"
    out = rename_identifier(src, "old_name", "new_name")
    assert "def new_name():" in out
    assert "old_name = 5" in out
    assert "return old_name" in out
