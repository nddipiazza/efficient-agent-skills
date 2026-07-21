/*
 * Copyright 2026 nddipiazza
 *
 * Licensed under the MIT License.
 */
package dev.nddipiazza.astskills;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.EqualsAndHashCode;
import lombok.Value;
import org.openrewrite.ExecutionContext;
import org.openrewrite.Option;
import org.openrewrite.Recipe;
import org.openrewrite.TreeVisitor;
import org.openrewrite.java.JavaIsoVisitor;
import org.openrewrite.java.search.FindInheritedFields;
import org.openrewrite.java.tree.J;
import org.openrewrite.java.tree.JavaType;
import org.openrewrite.marker.SearchResult;

import java.util.Set;
import java.util.stream.Collectors;

/**
 * find-inherited-fields-of-type.
 *
 * <p>Given a field type (e.g. {@code org.slf4j.Logger}), find every class in the codebase that
 * *inherits* (rather than directly declares) a non-private field of that type from one of its
 * superclasses. This complements find-fields-of-type, which only finds fields declared
 * directly on the matching class, missing fields made available purely through inheritance.
 *
 * <p>Wraps the upstream utility {@link org.openrewrite.java.search.FindInheritedFields}, which is a
 * plain static helper (not a runnable {@code Recipe}), so this is exposed as a first-class,
 * directly runnable skill.
 */
@Value
@EqualsAndHashCode(callSuper = false)
public class FindInheritedFieldsOfType extends Recipe {

    @Option(displayName = "Fully-qualified field type name",
            description = "A fully-qualified Java type name used to find inherited fields whose type is assignable to it.",
            example = "org.slf4j.Logger")
    String fullyQualifiedFieldTypeName;

    String displayName = "Find inherited fields of a given type";

    String description = "Find classes that inherit (rather than directly declare) a non-private field whose type " +
            "is assignable to the given fully-qualified type, walking the full superclass chain.";

    @JsonCreator
    public FindInheritedFieldsOfType(@JsonProperty("fullyQualifiedFieldTypeName") String fullyQualifiedFieldTypeName) {
        this.fullyQualifiedFieldTypeName = fullyQualifiedFieldTypeName;
    }

    @Override
    public TreeVisitor<?, ExecutionContext> getVisitor() {
        return new JavaIsoVisitor<ExecutionContext>() {
            @Override
            public J.ClassDeclaration visitClassDeclaration(J.ClassDeclaration classDecl, ExecutionContext ctx) {
                J.ClassDeclaration cd = super.visitClassDeclaration(classDecl, ctx);
                Set<JavaType.Variable> inherited = FindInheritedFields.find(cd, fullyQualifiedFieldTypeName);
                if (inherited.isEmpty()) {
                    return cd;
                }
                String names = inherited.stream()
                        .map(JavaType.Variable::getName)
                        .sorted()
                        .collect(Collectors.joining(", "));
                return SearchResult.found(cd, "inherits field(s) of type " + fullyQualifiedFieldTypeName + ": " + names);
            }
        };
    }
}
