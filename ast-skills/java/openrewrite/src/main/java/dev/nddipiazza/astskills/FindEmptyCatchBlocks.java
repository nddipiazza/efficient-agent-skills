/*
 * Copyright 2026 nddipiazza
 *
 * Licensed under the MIT License.
 */
package dev.nddipiazza.astskills;

import lombok.EqualsAndHashCode;
import lombok.Value;
import org.openrewrite.ExecutionContext;
import org.openrewrite.Recipe;
import org.openrewrite.TreeVisitor;
import org.openrewrite.java.JavaIsoVisitor;
import org.openrewrite.java.tree.J;
import org.openrewrite.marker.SearchResult;

/**
 * find-empty-catch-blocks.
 *
 * <p>Marks every {@code catch} block whose body contains no statements, i.e. a block that
 * silently swallows an exception. This is the AST-precise version of grepping for
 * {@code catch (...) {}} / {@code catch (...) { }}, which breaks the moment a developer adds a
 * single comment, blank line, or reformats the braces onto separate lines.
 */
@EqualsAndHashCode(callSuper = false)
@Value
public class FindEmptyCatchBlocks extends Recipe {

    String displayName = "Find empty catch blocks";

    String description = "Find `catch` blocks with no statements in their body, i.e. exceptions that are " +
            "silently swallowed. Unlike a text search for `catch (...) {}`, this matches regardless of " +
            "whitespace, comments-only bodies being excluded correctly (a body with only a comment still " +
            "has zero statements and is still flagged), and brace placement.";

    @Override
    public TreeVisitor<?, ExecutionContext> getVisitor() {
        return new JavaIsoVisitor<ExecutionContext>() {
            @Override
            public J.Try.Catch visitCatch(J.Try.Catch _catch, ExecutionContext ctx) {
                J.Try.Catch c = super.visitCatch(_catch, ctx);
                if (c.getBody().getStatements().isEmpty()) {
                    return SearchResult.found(c, "empty catch block swallows " +
                            c.getParameter().getTree().getVariables().get(0).getType());
                }
                return c;
            }
        };
    }
}
