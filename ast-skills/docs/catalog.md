---
title: Catalog
nav_order: 2
description: "Full catalog of ast-skills across Java, JavaScript, Python, and Go."
---

# Skill catalog

Every skill lives at `<language>/<toolchain>/skills/<slug>/SKILL.md` and documents: the
**problem**, **why AST beats an LLM reading tokens** for it, the **AST approach**, **inputs /
outputs**, **how to run it**, and its **status** (`implemented` = has code + test, `declarative` =
composed purely from existing upstream recipes with no custom code, `planned` = documented but not
yet built).
{: .fs-5 .fw-300 }

## Java — OpenRewrite

| Skill | Status |
|---|---|
| [audit-distinct-method-usage](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/audit-distinct-method-usage/SKILL.md) | declarative |
| [change-method-access-level](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/change-method-access-level/SKILL.md) | declarative |
| [change-method-target](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/change-method-target/SKILL.md) | declarative |
| [count-classpath-type-usage](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/count-classpath-type-usage/SKILL.md) | declarative |
| [diagnose-missing-type-information](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/diagnose-missing-type-information/SKILL.md) | declarative |
| [find-annotated-declarations](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-annotated-declarations/SKILL.md) | declarative |
| [find-class-hierarchy](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-class-hierarchy/SKILL.md) | declarative |
| [find-class-usages](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-class-usages/SKILL.md) | declarative |
| [find-comments-by-pattern](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-comments-by-pattern/SKILL.md) | declarative |
| [find-deprecated-api-usage](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-deprecated-api-usage/SKILL.md) | declarative |
| [find-empty-catch-blocks](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-empty-catch-blocks/SKILL.md) | implemented |
| [find-empty-methods-and-classes](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-empty-methods-and-classes/SKILL.md) | declarative |
| [find-fields-by-name](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-fields-by-name/SKILL.md) | declarative |
| [find-fields-of-type](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-fields-of-type/SKILL.md) | declarative |
| [find-ignored-method-results](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-ignored-method-results/SKILL.md) | declarative |
| [find-inherited-fields-of-type](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-inherited-fields-of-type/SKILL.md) | implemented |
| [find-interface-implementations](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-interface-implementations/SKILL.md) | declarative |
| [find-literals-by-pattern](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-literals-by-pattern/SKILL.md) | declarative |
| [find-method-callers](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-method-callers/SKILL.md) | declarative |
| [find-method-declarations](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-method-declarations/SKILL.md) | declarative |
| [find-repeatable-annotation-usage](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-repeatable-annotation-usage/SKILL.md) | declarative |
| [find-symbol-references](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-symbol-references/SKILL.md) | declarative |
| [find-unused-private-members](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/find-unused-private-members/SKILL.md) | declarative |
| [list-public-api-surface](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/list-public-api-surface/SKILL.md) | implemented |
| [list-referenced-types](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/list-referenced-types/SKILL.md) | implemented |
| [manage-annotation-attributes](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/manage-annotation-attributes/SKILL.md) | declarative |
| [manage-maven-dependencies](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/manage-maven-dependencies/SKILL.md) | declarative |
| [remove-unused-imports](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/remove-unused-imports/SKILL.md) | declarative |
| [rename-class-across-codebase](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/rename-class-across-codebase/SKILL.md) | declarative |
| [rename-method-across-codebase](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/rename-method-across-codebase/SKILL.md) | declarative |
| [rename-package-across-codebase](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/rename-package-across-codebase/SKILL.md) | declarative |
| [reorder-and-clean-imports](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/reorder-and-clean-imports/SKILL.md) | declarative |
| [upgrade-dependency-version](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/upgrade-dependency-version/SKILL.md) | declarative |
| [upgrade-maven-parent-version](https://github.com/nddipiazza/ast-skills/tree/master/java/openrewrite/skills/upgrade-maven-parent-version/SKILL.md) | declarative |

## JavaScript — jscodeshift

| Skill | Status |
|---|---|
| [convert-var-to-let-const](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/convert-var-to-let-const/SKILL.md) | implemented |
| [find-classes-extending](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-classes-extending/SKILL.md) | implemented |
| [find-console-calls](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-console-calls/SKILL.md) | implemented |
| [find-function-calls](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-function-calls/SKILL.md) | implemented |
| [find-imports-of-module](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-imports-of-module/SKILL.md) | implemented |
| [find-todo-comments](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-todo-comments/SKILL.md) | implemented |
| [find-unused-imports](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/find-unused-imports/SKILL.md) | implemented |
| [list-exported-api-surface](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/list-exported-api-surface/SKILL.md) | implemented |
| [rename-identifier](https://github.com/nddipiazza/ast-skills/tree/master/javascript/jscodeshift/skills/rename-identifier/SKILL.md) | implemented |

## Python — LibCST

| Skill | Status |
|---|---|
| [find-bare-except](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-bare-except/SKILL.md) | implemented |
| [find-classes-extending](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-classes-extending/SKILL.md) | implemented |
| [find-function-calls](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-function-calls/SKILL.md) | implemented |
| [find-imports-of-module](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-imports-of-module/SKILL.md) | implemented |
| [find-mutable-default-arguments](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-mutable-default-arguments/SKILL.md) | implemented |
| [find-todo-comments](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-todo-comments/SKILL.md) | implemented |
| [find-unused-imports](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/find-unused-imports/SKILL.md) | implemented |
| [rename-identifier](https://github.com/nddipiazza/ast-skills/tree/master/python/libcst/skills/rename-identifier/SKILL.md) | implemented |

## Go — go/ast

| Skill | Status |
|---|---|
| [find-deprecated-declarations](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-deprecated-declarations/SKILL.md) | implemented |
| [find-empty-error-checks](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-empty-error-checks/SKILL.md) | implemented |
| [find-function-calls](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-function-calls/SKILL.md) | implemented |
| [find-imports-of-package](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-imports-of-package/SKILL.md) | implemented |
| [find-structs-embedding](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-structs-embedding/SKILL.md) | implemented |
| [find-todo-comments](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-todo-comments/SKILL.md) | implemented |
| [find-unused-imports](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/find-unused-imports/SKILL.md) | implemented |
| [list-exported-api-surface](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/list-exported-api-surface/SKILL.md) | implemented |
| [rename-identifier](https://github.com/nddipiazza/ast-skills/tree/master/golang/goast/skills/rename-identifier/SKILL.md) | implemented |

