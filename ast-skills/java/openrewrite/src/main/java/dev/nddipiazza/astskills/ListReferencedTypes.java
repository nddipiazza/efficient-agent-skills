/*
 * Copyright 2026 nddipiazza
 *
 * Licensed under the MIT License.
 */
package dev.nddipiazza.astskills;

import lombok.Getter;
import org.openrewrite.ExecutionContext;
import org.openrewrite.Recipe;
import org.openrewrite.TreeVisitor;
import org.openrewrite.java.JavaIsoVisitor;
import org.openrewrite.java.search.FindReferencedTypes;
import org.openrewrite.java.tree.J;
import org.openrewrite.java.tree.JavaType;
import org.openrewrite.marker.SearchResult;

import java.util.Set;
import java.util.stream.Collectors;

/**
 * list-referenced-types.
 *
 * <p>For each compilation unit, lists every distinct fully-qualified type it references (field
 * types, method signatures, generics, casts, etc.) — the reverse of "find every usage of type X"
 * (find-class-usages): here, given a file, we want every type *it* depends on. This is the AST-precise
 * version of "read this file and tell me what it imports/uses", useful for impact analysis,
 * module-boundary checks, and dependency-graph construction, without an LLM reading and mentally
 * cataloguing every reference in the file.
 *
 * <p>Wraps the upstream utility {@link org.openrewrite.java.search.FindReferencedTypes}, which is a
 * plain static helper (not a runnable {@code Recipe}), so this is exposed as a first-class,
 * directly runnable skill.
 */
public class ListReferencedTypes extends Recipe {

    @Getter
    final String displayName = "List referenced types";

    @Getter
    final String description = "For each compilation unit, mark it with the set of fully-qualified types it references, " +
            "so the dependency footprint of a file can be enumerated in one deterministic pass.";

    @Override
    public TreeVisitor<?, ExecutionContext> getVisitor() {
        return new JavaIsoVisitor<ExecutionContext>() {
            @Override
            public J.CompilationUnit visitCompilationUnit(J.CompilationUnit cu, ExecutionContext ctx) {
                J.CompilationUnit c = super.visitCompilationUnit(cu, ctx);
                Set<JavaType.FullyQualified> referenced = FindReferencedTypes.find(c);
                if (referenced.isEmpty()) {
                    return c;
                }
                java.util.Set<String> distinctNames = referenced.stream()
                        .map(JavaType.FullyQualified::getFullyQualifiedName)
                        .collect(Collectors.toCollection(java.util.TreeSet::new));
                return SearchResult.found(c, "references: " + String.join(", ", distinctNames));
            }
        };
    }
}
