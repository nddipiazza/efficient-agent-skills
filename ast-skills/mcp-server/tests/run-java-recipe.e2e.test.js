// Real end-to-end test: uses the run_java_recipe MCP tool to actually invoke
// rewrite-maven-plugin:dryRun against the shared fixture Maven project used by the
// testing/ harness's own java-recipe-smoke integration test. This proves the MCP server can
// really execute a skill, not just look one up. Slow (spawns Maven), so kept separate from the
// fast protocol integration test.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/create-server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const FIXTURE_PROJECT = path.join(REPO_ROOT, 'testing', 'fixtures', 'java', 'sample-project');

describe('run_java_recipe end-to-end (real mvn rewrite-maven-plugin:dryRun)', () => {
  let client;
  let scratch;

  beforeAll(async () => {
    const server = createServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: 'e2e-test-client', version: '1.0.0' });
    await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);

    scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ast-skills-mcp-e2e-'));
    fs.cpSync(FIXTURE_PROJECT, scratch, { recursive: true, filter: (src) => !src.includes(`${path.sep}target`) });
    execFileSync('git', ['init', '-q'], { cwd: scratch });
    execFileSync('git', ['add', '-A'], { cwd: scratch });
    execFileSync('git', ['-c', 'user.email=t@t.com', '-c', 'user.name=t', 'commit', '-q', '-m', 'init'], {
      cwd: scratch,
    });
  });

  afterAll(() => {
    if (scratch) fs.rmSync(scratch, { recursive: true, force: true });
  });

  test(
    'runs find-class-usages against the fixture project via the MCP tool',
    async () => {
      const result = await client.callTool({
        name: 'run_java_recipe',
        arguments: { slug: 'find-class-usages', targetProjectDir: scratch, mode: 'dryRun' },
      });
      const parsed = JSON.parse(result.content[0].text);
      if (!parsed.success) {
        throw new Error(`run_java_recipe failed:\n${parsed.stdout}\n${parsed.stderr}`);
      }
      expect(parsed.success).toBe(true);
      expect(parsed.activeRecipe).toBe('dev.nddipiazza.astskills.skills.FindClassUsages');
    },
    180000
  );

  test(
    'options override the recipe.yml placeholder so it actually finds the real target class',
    async () => {
      // Without options this would search for the checked-in placeholder (com.acme.billing.Invoice),
      // which does not exist in the fixture project and would find nothing. Passing the real
      // fully-qualified type name via `options` is what makes the skill usable for a real target.
      // java.lang.Exception is genuinely referenced (in a catch clause) inside Widget.java, unlike
      // com.example.Widget itself, whose only appearance is its own declaration (not a "usage").
      const result = await client.callTool({
        name: 'run_java_recipe',
        arguments: {
          slug: 'find-class-usages',
          targetProjectDir: scratch,
          mode: 'dryRun',
          options: { fullyQualifiedTypeName: 'java.lang.Exception' },
        },
      });
      const parsed = JSON.parse(result.content[0].text);
      if (!parsed.success) {
        throw new Error(`run_java_recipe failed:\n${parsed.stdout}\n${parsed.stderr}`);
      }
      expect(parsed.success).toBe(true);
      expect(parsed.matched).toBe(true);
      expect(parsed.patch).toMatch(/Widget\.java/);
    },
    180000
  );

  test(
    'an unmatched option key fails loudly instead of silently running the placeholder',
    async () => {
      const result = await client.callTool({
        name: 'run_java_recipe',
        arguments: {
          slug: 'find-class-usages',
          targetProjectDir: scratch,
          mode: 'dryRun',
          options: { thisIsNotARealOptionName: 'com.example.Widget' },
        },
      });
      expect(result.isError).toBe(true);
      const parsed = JSON.parse(result.content[0].text);
      expect(parsed.success).toBe(false);
      expect(parsed.stderr).toMatch(/thisIsNotARealOptionName/);
    },
    180000
  );
});
