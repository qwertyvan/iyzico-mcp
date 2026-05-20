#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createClient } from './client.js';
import { loadEnv } from './env.js';
import { logger } from './logger.js';
import { registerTools } from './tools/index.js';

async function main(): Promise<void> {
  const env = loadEnv();
  const client = createClient(env);

  const server = new McpServer({
    name: 'iyzico-mcp',
    version: '0.0.1',
  });

  registerTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info('iyzico-mcp ready', {
    baseUrl: env.baseUrl,
    mode: env.isProd ? 'production' : 'sandbox',
  });
}

main().catch((err) => {
  process.stderr.write(`iyzico-mcp fatal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
