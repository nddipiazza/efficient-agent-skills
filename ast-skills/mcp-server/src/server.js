#!/usr/bin/env node
// CLI entrypoint: creates the ast-skills MCP server and connects it over stdio - this is the
// file every MCP client config (Cursor, Codex, Claude, Copilot CLI) should point `command`/`args`
// at, e.g. `node /path/to/ast-skills/mcp-server/src/server.js`.
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './create-server.js';

const server = createServer();
const transport = new StdioServerTransport();
await server.connect(transport);
