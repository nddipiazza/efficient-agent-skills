# java / openrewrite

AST skills for Java built on [OpenRewrite](https://docs.openrewrite.org/) `8.56.1`. OpenRewrite
parses Java (and Maven/Gradle build files) into a type-attributed Lossless Semantic Tree (LST) —
every reference already knows its resolved type, so these skills answer structural questions
exactly, without an LLM reading and reasoning over raw source text.

## The skills

| Skill | Status | Upstream / custom recipe |
|---|---|---|
| [Sample every distinct way a method is called](skills/audit-distinct-method-usage) | declarative | `org.openrewrite.java.search.FindDistinctMethods` |
| [Change method access level](skills/change-method-access-level) | declarative | `org.openrewrite.java.ChangeMethodAccessLevel` |
| [Retarget a method call to a different type](skills/change-method-target) | declarative | `org.openrewrite.java.ChangeMethodTargetToStatic` |
| [Measure classpath size per source set](skills/count-classpath-type-usage) | declarative | `org.openrewrite.java.search.ClasspathTypeCounts` |
| [Diagnose missing/broken type attribution](skills/diagnose-missing-type-information) | declarative | `org.openrewrite.java.search.FindMissingTypes` |
| [Find annotated declarations](skills/find-annotated-declarations) | declarative | `org.openrewrite.java.search.FindAnnotations` |
| [Find class hierarchy](skills/find-class-hierarchy) | declarative | `org.openrewrite.java.search.FindClassHierarchy` |
| [Find class/type usages](skills/find-class-usages) | declarative | `org.openrewrite.java.search.FindTypes` |
| [Find comments by pattern (TODO/FIXME)](skills/find-comments-by-pattern) | declarative | `org.openrewrite.java.search.FindComments` |
| [Find deprecated API usage](skills/find-deprecated-api-usage) | declarative | `FindDeprecatedMethods` / `FindDeprecatedClasses` / `FindDeprecatedFields` |
| [Find empty catch blocks](skills/find-empty-catch-blocks) | **implemented** | custom: `FindEmptyCatchBlocks` |
| [Find empty method bodies and empty classes](skills/find-empty-methods-and-classes) | declarative | `FindEmptyMethods` / `FindEmptyClasses` |
| [Find every use of a specific field](skills/find-fields-by-name) | declarative | `org.openrewrite.java.search.FindFields` |
| [Find fields of type](skills/find-fields-of-type) | declarative | `org.openrewrite.java.search.FindFieldsOfType` |
| [Find ignored return values](skills/find-ignored-method-results) | declarative | `org.openrewrite.java.search.ResultOfMethodCallIgnored` |
| [Find classes that inherit a field of a given type](skills/find-inherited-fields-of-type) | **implemented** | custom: `FindInheritedFieldsOfType` |
| [Find interface implementations](skills/find-interface-implementations) | declarative | `org.openrewrite.java.search.FindImplementations` |
| [Find literals by pattern](skills/find-literals-by-pattern) | declarative | `org.openrewrite.java.search.FindLiterals` |
| [Find method callers](skills/find-method-callers) | declarative | `org.openrewrite.java.search.FindMethods` |
| [Find method declarations](skills/find-method-declarations) | declarative | `org.openrewrite.java.search.FindMethodDeclaration` |
| [Find usage of @Repeatable annotations](skills/find-repeatable-annotation-usage) | declarative | `org.openrewrite.java.search.FindRepeatableAnnotations` |
| [Find symbol references](skills/find-symbol-references) | declarative | `org.openrewrite.java.search.FindSymbols` |
| [Find unused private members](skills/find-unused-private-members) | declarative | `RemoveUnusedPrivateMethods` / `RemoveUnusedPrivateFields` / `RemoveUnusedLocalVariables` |
| [List public API surface](skills/list-public-api-surface) | **implemented** | custom: `ListPublicApiSurface` |
| [List every type a file references](skills/list-referenced-types) | **implemented** | custom: `ListReferencedTypes` |
| [Add, update, or remove annotation attributes](skills/manage-annotation-attributes) | declarative | `AddOrUpdateAnnotationAttribute` / `RemoveAnnotation` |
| [Add, remove, retarget, or exclude a Maven dependency](skills/manage-maven-dependencies) | declarative | `AddDependency` / `RemoveDependency` / `ChangeDependencyGroupIdAndArtifactId` / `ExcludeDependency` |
| [Remove unused imports](skills/remove-unused-imports) | declarative | `org.openrewrite.java.RemoveUnusedImports` |
| [Rename class across codebase](skills/rename-class-across-codebase) | declarative | `org.openrewrite.java.ChangeType` |
| [Rename method across codebase](skills/rename-method-across-codebase) | declarative | `org.openrewrite.java.ChangeMethodName` |
| [Rename package across codebase](skills/rename-package-across-codebase) | declarative | `org.openrewrite.java.ChangePackage` |
| [Reorder and clean up imports](skills/reorder-and-clean-imports) | declarative | `org.openrewrite.java.OrderImports` |
| [Upgrade dependency version](skills/upgrade-dependency-version) | declarative | `org.openrewrite.maven.UpgradeDependencyVersion` |
| [Upgrade a Maven parent POM version](skills/upgrade-maven-parent-version) | declarative | `org.openrewrite.maven.UpgradeParentVersion` |

"declarative" skills are a thin, documented YAML wrapper (`recipe.yml` in each skill folder) around
an existing, battle-tested upstream OpenRewrite recipe — no custom code needed, just the right
recipe pointed at the right parameters. "implemented" skills are custom `Recipe` subclasses in this
module with their own unit tests, for tasks with no directly-runnable upstream recipe (either
because none exists, or because the upstream code is a utility/visitor meant to be called from
other recipes rather than run standalone). New skills are added as more useful OpenRewrite
operations are catalogued — the list below is not a fixed/final count.

## Project layout

```
openrewrite/
├── pom.xml
├── skills/<slug>/
│   ├── SKILL.md      <- problem / why-AST / how to run
│   └── recipe.yml    <- runnable declarative recipe (declarative skills only)
└── src/
    ├── main/java/dev/nddipiazza/astskills/   <- custom Recipe classes (implemented skills)
    └── test/java/dev/nddipiazza/astskills/   <- RewriteTest-based unit tests
```

## Building & testing

```bash
mvn -q -f java/openrewrite/pom.xml test
```

## Running a skill against a real project

Declarative skills can be run directly against any Maven project using their `recipe.yml`:

```bash
mvn org.openrewrite.maven:rewrite-maven-plugin:run \
    -Drewrite.configLocation=/absolute/path/to/skills/find-class-usages/recipe.yml \
    -Drewrite.activeRecipes=dev.nddipiazza.astskills.skills.FindClassUsages \
    -f /path/to/target/project/pom.xml
```

Implemented (custom) skills can be run the same way once this module is `mvn install`ed, or
exercised directly via their unit tests (`mvn test -Dtest=ListPublicApiSurfaceTest`).
