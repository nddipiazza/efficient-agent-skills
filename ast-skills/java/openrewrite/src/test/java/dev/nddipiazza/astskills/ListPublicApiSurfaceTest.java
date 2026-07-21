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

class ListPublicApiSurfaceTest implements RewriteTest {

    @Override
    public void defaults(RecipeSpec spec) {
        spec.recipe(new ListPublicApiSurface());
    }

    @Test
    void marksPublicClassMethodAndField() {
        rewriteRun(
          java(
            """
              class Helper {
                  private int internalCounter;
              }

              public class Invoice {
                  public double total;
                  private double discount;

                  public double computeTotal() {
                      return total - discount;
                  }

                  private double computeDiscount() {
                      return discount;
                  }
              }
              """,
            """
              class Helper {
                  private int internalCounter;
              }

              /*~~(public API: Class Invoice)~~>*/public class Invoice {
                  /*~~(public API: field)~~>*/public double total;
                  private double discount;

                  /*~~(public API: method computeTotal)~~>*/public double computeTotal() {
                      return total - discount;
                  }

                  private double computeDiscount() {
                      return discount;
                  }
              }
              """
          )
        );
    }

    @Test
    void interfaceMembersAreImplicitlyPublic() {
        rewriteRun(
          java(
            """
              public interface PaymentGateway {
                  double FEE_RATE = 0.02;

                  void charge(double amount);
              }
              """,
            """
              /*~~(public API: Interface PaymentGateway)~~>*/public interface PaymentGateway {
                  /*~~(public API: field)~~>*/double FEE_RATE = 0.02;

                  /*~~(public API: method charge)~~>*/void charge(double amount);
              }
              """
          )
        );
    }
}
