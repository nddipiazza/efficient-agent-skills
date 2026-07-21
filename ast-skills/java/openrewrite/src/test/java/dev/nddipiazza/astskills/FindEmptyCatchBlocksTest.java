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

class FindEmptyCatchBlocksTest implements RewriteTest {

    @Override
    public void defaults(RecipeSpec spec) {
        spec.recipe(new FindEmptyCatchBlocks());
    }

    @Test
    void marksTrulyEmptyCatchBlock() {
        rewriteRun(
          java(
            """
              class A {
                  void risky() {
                      try {
                          doSomething();
                      } catch (Exception e) {
                      }
                  }
                  void doSomething() {}
              }
              """,
            """
              class A {
                  void risky() {
                      try {
                          doSomething();
                      } /*~~(empty catch block swallows java.lang.Exception)~~>*/catch (Exception e) {
                      }
                  }
                  void doSomething() {}
              }
              """
          )
        );
    }

    @Test
    void doesNotMarkCatchBlockThatHandlesTheException() {
        rewriteRun(
          java(
            """
              class A {
                  void risky() {
                      try {
                          doSomething();
                      } catch (Exception e) {
                          log(e);
                      }
                  }
                  void doSomething() {}
                  void log(Exception e) {}
              }
              """
          )
        );
    }
}
