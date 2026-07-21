// ast-skills MCP server: exposes the ast-skills catalog (Java/OpenRewrite,
// JavaScript/jscodeshift, Python/LibCST, Go/go-ast) as MCP tools so any MCP-capable client
// (Cursor, Claude Code, Codex CLI, GitHub Copilot CLI) can discover and, where the skill is
// data-driven enough to run generically, execute these AST-based skills without an LLM reading
// raw source code.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { listSkills, getSkillBySlug, readSkillMarkdown, readSkillRecipeYml } from './catalog.js';
import { runJavaRecipe } from './run-java-recipe.js';
import { appendJournal } from './journal.js';

// Factory so tests can create a fresh server instance and connect it to an in-memory transport
// instead of stdio.
export function createServer() {
  const server = new McpServer({
    name: 'ast-skills',
    version: '1.0.0',
  });

server.registerTool(
  'list_skills',
  {
    title: 'List AST skills',
    description:
      'Lists every AST-parser-based skill in the ast-skills catalog across all languages (java/openrewrite, javascript/jscodeshift, python/libcst, golang/goast). ' +
      'Use this FIRST, before grepping or reading source files by hand, to check whether a deterministic AST-based skill already covers the task ' +
      '(e.g. find usages, rename a symbol, find dead code, list an API surface). Optionally filter by language.',
    inputSchema: {
      language: z
        .enum(['java', 'javascript', 'python', 'golang'])
        .optional()
        .describe('Restrict results to one language module.'),
    },
  },
  async ({ language }) => {
    const skills = listSkills().filter((s) => !language || s.language === language);
    const summary = skills.map((s) => ({
      slug: s.slug,
      language: s.language,
      toolchain: s.toolchain,
      description: s.description,
      runnable_via_mcp: s.hasRecipeYml,
    }));
    appendJournal('ast', {
      tool: 'list_skills',
      language: language || null,
      result_count: summary.length,
    });
    return {
      content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }],
    };
  }
);

server.registerTool(
  'get_skill',
  {
    title: 'Get AST skill documentation',
    description:
      'Returns the full SKILL.md documentation for one ast-skills catalog entry by slug (e.g. "find-class-usages"), ' +
      'including the exact command(s) to run it by hand, PLUS (for java/openrewrite skills) the raw recipe.yml so you ' +
      'can see the exact placeholder option keys (e.g. `fullyQualifiedTypeName`, `methodPattern`) to override via ' +
      'run_java_recipe\'s `options` parameter. Always call this before run_java_recipe so you pass the correct option ' +
      'names for THIS specific skill (they differ per skill/recipe class) - do not guess them.',
    inputSchema: {
      slug: z.string().describe('The skill slug as returned by list_skills, e.g. "find-class-usages".'),
    },
  },
  async ({ slug }) => {
    const skill = getSkillBySlug(slug);
    if (!skill) {
      appendJournal('ast', { tool: 'get_skill', slug, success: false, error: 'unknown slug' });
      return {
        isError: true,
        content: [{ type: 'text', text: `No skill found with slug "${slug}". Call list_skills to see valid slugs.` }],
      };
    }
    const recipeYml = readSkillRecipeYml(skill);
    const parts = [readSkillMarkdown(skill)];
    if (recipeYml) {
      parts.push(
        '\n---\n\n## recipe.yml (as checked in, with placeholder option values)\n\n' +
          '```yaml\n' +
          recipeYml +
          '\n```\n\n' +
          'To run this against a real target, call run_java_recipe with `options` set to the real values for ' +
          'whichever keys above are placeholders (e.g. `{ "fullyQualifiedTypeName": "org.apache.tika.parser.pdf.PDFParserConfig" }`).'
      );
    }
    const text = parts.join('');
    appendJournal('ast', {
      tool: 'get_skill',
      slug,
      language: skill.language,
      toolchain: skill.toolchain,
      success: true,
      output_bytes: text.length,
      est_tokens_saved: Math.round(text.length / 4),
    });
    return { content: [{ type: 'text', text }] };
  }
);

server.registerTool(
  'run_java_recipe',
  {
    title: 'Run a java/openrewrite AST skill',
    description:
      'Executes a java/openrewrite declarative skill (one backed by a recipe.yml) against a real target Maven project using the ' +
      'actual rewrite-maven-plugin - no LLM reads the target source. Use list_skills(language: "java") to find slugs, and check ' +
      '"runnable_via_mcp": true first (only declarative recipe.yml-backed skills can run through this tool; a handful of ' +
      'java/openrewrite skills are custom Recipe classes with their own Maven module and are not runnable this way). ' +
      'IMPORTANT: every checked-in recipe.yml ships with illustrative PLACEHOLDER values (e.g. a made-up class/method name) ' +
      'so it reads as documentation - running a skill without overriding those via `options` will search for the placeholder, ' +
      'not your real target, and return nothing useful. Always call get_skill first to see the exact option key names for ' +
      'this skill\'s recipe.yml, then pass the real values via `options` (e.g. ' +
      '{ "fullyQualifiedTypeName": "org.apache.tika.parser.pdf.PDFParserConfig" } for find-class-usages, or ' +
      '{ "methodPattern": "org.apache.tika.parser.pdf.PDFParserConfig getFoo()" } for find-method-callers). ' +
      'Defaults to dryRun (produces a diff, does not modify files); pass mode: "run" to apply changes in place. ' +
      'The result includes `matched` (boolean) and `patch` (unified diff of what the recipe found/would change, or ' +
      'null if nothing matched) - read `patch`, not `stdout`, to see what was actually found.',
    inputSchema: {
      slug: z.string().describe('The java/openrewrite skill slug, e.g. "find-class-usages".'),
      targetProjectDir: z
        .string()
        .describe('Absolute path to the target Maven project (must contain pom.xml and be a git working tree).'),
      mode: z
        .enum(['dryRun', 'run'])
        .optional()
        .describe('"dryRun" (default) produces a diff without modifying files; "run" applies changes in place.'),
      options: z
        .record(z.string(), z.any())
        .optional()
        .describe(
          'Overrides for this skill\'s recipe.yml placeholder option values, as a flat { key: value } map (e.g. ' +
            '{ "methodPattern": "com.example.Foo bar(..)" }). Get the exact key names from get_skill first - an unknown ' +
            'key name is reported as an error rather than silently ignored.'
        ),
    },
  },
  async ({ slug, targetProjectDir, mode, options }) => {
    const skill = getSkillBySlug(slug);
    if (!skill) {
      appendJournal('ast', { tool: 'run_java_recipe', slug, success: false, error: 'unknown slug' });
      return {
        isError: true,
        content: [{ type: 'text', text: `No skill found with slug "${slug}". Call list_skills to see valid slugs.` }],
      };
    }
    if (skill.language !== 'java' || !skill.hasRecipeYml) {
      appendJournal('ast', {
        tool: 'run_java_recipe',
        slug,
        success: false,
        error: 'not runnable via MCP (no recipe.yml)',
      });
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text:
              `Skill "${slug}" is not runnable via run_java_recipe (language=${skill.language}, hasRecipeYml=${skill.hasRecipeYml}). ` +
              'Call get_skill for the exact command to run it by hand.',
          },
        ],
      };
    }
    try {
      const result = await runJavaRecipe({ recipeYmlPath: skill.recipeYmlPath, targetProjectDir, mode, options });
      appendJournal('ast', {
        tool: 'run_java_recipe',
        slug,
        targetProjectDir,
        mode: mode || 'dryRun',
        success: result.success,
        matched: result.matched ?? null,
        patch_bytes: result.patch ? result.patch.length : 0,
      });
      return {
        isError: !result.success,
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (err) {
      appendJournal('ast', { tool: 'run_java_recipe', slug, targetProjectDir, success: false, error: err.message });
      return { isError: true, content: [{ type: 'text', text: `Error: ${err.message}` }] };
    }
  }
);

  return server;
}
