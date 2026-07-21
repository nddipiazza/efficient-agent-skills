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

class FindInheritedFieldsOfTypeTest implements RewriteTest {

    @Override
    public void defaults(RecipeSpec spec) {
        spec.recipe(new FindInheritedFieldsOfType("org.acme.logging.Logger"));
    }

    @Test
    void marksClassInheritingFieldOfGivenType() {
        rewriteRun(
          java(
            """
              package org.acme.logging;
              public class Logger {
              }
              """
          ),
          java(
            """
              package org.acme.logging;
              public class Base {
                  protected Logger log;
              }
              """
          ),
          java(
            """
              package org.acme.logging;
              class Invoice extends Base {
                  void send() {
                      log.toString();
                  }
              }
              """,
            """
              package org.acme.logging;
              /*~~(inherits field(s) of type org.acme.logging.Logger: log)~~>*/class Invoice extends Base {
                  void send() {
                      log.toString();
                  }
              }
              """
          )
        );
    }

    @Test
    void doesNotMarkClassWithNoInheritedFieldOfThatType() {
        rewriteRun(
          java(
            """
              package org.acme.logging;
              public class Base {
                  protected int count;
              }
              """
          ),
          java(
            """
              package org.acme.logging;
              class Invoice extends Base {
              }
              """
          )
        );
    }
}
