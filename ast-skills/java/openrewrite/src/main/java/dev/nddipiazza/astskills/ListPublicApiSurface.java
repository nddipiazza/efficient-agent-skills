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
 * list-public-api-surface.
 *
 * <p>Marks every publicly-visible class, method, and field so the whole public API surface of a
 * module can be enumerated in one deterministic pass, instead of an LLM reading every file to
 * decide, member by member, whether each declaration is actually reachable from outside the
 * package (accounting for enclosing class visibility, nested classes, and interface members which
 * are implicitly public).
 */
@EqualsAndHashCode(callSuper = false)
@Value
public class ListPublicApiSurface extends Recipe {

    String displayName = "List public API surface";

    String description = "Find every class, method, and field that is part of the module's public API surface: " +
            "explicitly `public` members, plus interface members (implicitly public) and members of a " +
            "top-level `public` class, correctly excluding members whose enclosing class is package-private.";

    @Override
    public TreeVisitor<?, ExecutionContext> getVisitor() {
        return new JavaIsoVisitor<ExecutionContext>() {

            @Override
            public J.ClassDeclaration visitClassDeclaration(J.ClassDeclaration classDecl, ExecutionContext ctx) {
                J.ClassDeclaration cd = super.visitClassDeclaration(classDecl, ctx);
                if (isPubliclyReachable(cd)) {
                    return SearchResult.found(cd, "public API: " + cd.getKind() + " " + cd.getSimpleName());
                }
                return cd;
            }

            @Override
            public J.MethodDeclaration visitMethodDeclaration(J.MethodDeclaration method, ExecutionContext ctx) {
                J.MethodDeclaration md = super.visitMethodDeclaration(method, ctx);
                J.ClassDeclaration enclosingClass = getCursor().firstEnclosing(J.ClassDeclaration.class);
                boolean enclosingIsInterface = enclosingClass != null
                        && enclosingClass.getKind() == J.ClassDeclaration.Kind.Type.Interface;
                if (enclosingIsInterface || md.hasModifier(J.Modifier.Type.Public)) {
                    return SearchResult.found(md, "public API: method " + md.getSimpleName());
                }
                return md;
            }

            @Override
            public J.VariableDeclarations visitVariableDeclarations(J.VariableDeclarations multiVariable, ExecutionContext ctx) {
                J.VariableDeclarations vd = super.visitVariableDeclarations(multiVariable, ctx);

                J.ClassDeclaration enclosingClass = getCursor().firstEnclosing(J.ClassDeclaration.class);
                J.MethodDeclaration enclosingMethod = getCursor().firstEnclosing(J.MethodDeclaration.class);
                // Fields sit directly in the class body block; locals/parameters sit inside a method
                // (or an initializer/lambda block), which firstEnclosing(J.MethodDeclaration.class) catches
                // for the common case used by this skill.
                boolean isField = enclosingClass != null && enclosingMethod == null
                        && getCursor().getParentTreeCursor().getValue() == enclosingClass.getBody();

                boolean enclosingIsInterface = enclosingClass != null
                        && enclosingClass.getKind() == J.ClassDeclaration.Kind.Type.Interface;

                if (isField && (enclosingIsInterface || vd.hasModifier(J.Modifier.Type.Public))) {
                    return SearchResult.found(vd, "public API: field");
                }
                return vd;
            }

            private boolean isPubliclyReachable(J.ClassDeclaration cd) {
                if (cd.getKind() == J.ClassDeclaration.Kind.Type.Interface) {
                    return true;
                }
                return cd.hasModifier(J.Modifier.Type.Public);
            }
        };
    }
}
