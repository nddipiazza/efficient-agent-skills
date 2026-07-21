/*
 * Copyright 2026 nddipiazza
 *
 * Licensed under the MIT License.
 */
package dev.nddipiazza.astskills;

import org.junit.jupiter.api.Test;
import org.openrewrite.test.RecipeSpec;
import org.openrewrite.test.RewriteTest;

import static org.openrewrite.java.Assertions.java;

class ListReferencedTypesTest implements RewriteTest {

    @Override
    public void defaults(RecipeSpec spec) {
        spec.recipe(new ListReferencedTypes());
    }

    @Test
    void marksCompilationUnitWithReferencedTypes() {
        rewriteRun(
          java(
            """
              import java.util.List;
              import java.util.ArrayList;

              class Invoice {
                  List<String> items = new ArrayList<>();
              }
              """,
            """
              /*~~(references: java.lang.String, java.util.ArrayList, java.util.List)~~>*/import java.util.List;
              import java.util.ArrayList;

              class Invoice {
                  List<String> items = new ArrayList<>();
              }
              """
          )
        );
    }
}
