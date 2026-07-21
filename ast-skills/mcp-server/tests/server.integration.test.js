// Integration test: connects a real MCP Client to the real ast-skills server over an in-memory
// transport pair, and drives it through the actual MCP protocol (initialize, tools/list,
// tools/call) - exactly as Cursor/Claude/Codex/Copilot CLI would, just without spawning a
// separate process.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/create-server.js';

async function connectedClient() {
  const server = createServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test-client', version: '1.0.0' });
  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
  return { client, server };
}

describe('ast-skills MCP server (in-memory protocol integration)', () => {
  let client;

  beforeAll(async () => {
    ({ client } = await connectedClient());
  });

  test('advertises all 3 tools', async () => {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    expect(names).toEqual(['get_skill', 'list_skills', 'run_java_recipe']);
  });

  test('list_skills returns the full catalog as JSON', async () => {
    const result = await client.callTool({ name: 'list_skills', arguments: {} });
    expect(result.isError).toBeFalsy();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.length).toBeGreaterThan(50);
    expect(parsed.some((s) => s.slug === 'find-class-usages' && s.runnable_via_mcp)).toBe(true);
  });

  test('list_skills filters by language', async () => {
    const result = await client.callTool({ name: 'list_skills', arguments: { language: 'golang' } });
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.length).toBeGreaterThan(0);
    expect(parsed.every((s) => s.language === 'golang')).toBe(true);
  });

  test('get_skill returns the SKILL.md body for a known slug', async () => {
    const result = await client.callTool({ name: 'get_skill', arguments: { slug: 'find-class-usages' } });
    expect(result.isError).toBeFalsy();
    expect(result.content[0].text).toContain('## Problem');
  });

  test('get_skill errors on an unknown slug', async () => {
    const result = await client.callTool({ name: 'get_skill', arguments: { slug: 'nope-not-real' } });
    expect(result.isError).toBe(true);
  });

  test('run_java_recipe errors clearly for a non-java or non-declarative skill', async () => {
    const result = await client.callTool({
      name: 'run_java_recipe',
      arguments: { slug: 'convert-var-to-let-const', targetProjectDir: '/tmp' },
    });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('not runnable via run_java_recipe');
  });

  test('run_java_recipe errors clearly for an unknown slug', async () => {
    const result = await client.callTool({
      name: 'run_java_recipe',
      arguments: { slug: 'nope-not-real', targetProjectDir: '/tmp' },
    });
    expect(result.isError).toBe(true);
  });
});
