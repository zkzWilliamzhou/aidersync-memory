#!/usr/bin/env node
/**
 * AiderSync Memory - AI Agent Memory & State Synchronization Platform
 * Main CLI Entry Point
 */

const { Command } = require('commander');
const { startMCPServer } = require('../packages/mcp-tools/mcp-server');
const { MemoryCore } = require('../packages/memory-core/memory-core');
const { VectorDB } = require('../packages/vector-db/vector-db');

// Constants
const DEFAULT_PORT = 3030;

const program = new Command();

program
  .name('aidersync-memory')
  .description('AI Agent Memory & State Synchronization Platform')
  .version('1.0.0');

program
  .command('server')
  .description('Start MCP memory server')
  .option('-p, --port <port>', 'Port to run server on', String(DEFAULT_PORT))
  .option('--dev', 'Development mode')
  .action(async (options) => {
    console.log('🚀 Starting AiderSync Memory MCP Server...');
    await startMCPServer(parseInt(options.port), options.dev);
  });

program
  .command('init')
  .description('Initialize AiderSync in current project')
  .option('--project-id <id>', 'Project ID for memory isolation')
  .action(async (options) => {
    const memory = new MemoryCore({ projectId: options.projectId });
    await memory.initialize();
    console.log('✅ AiderSync initialized successfully');
  });

program
  .command('sync')
  .description('Sync memory across devices (planned for v1.1)')
  .option('--pull', 'Pull remote memories')
  .option('--push', 'Push local memories')
  .action(async (options) => {
    console.log('🔄 Memory sync is planned for v1.1');
    if (options.pull) console.log('  📥 Pull mode: not yet implemented');
    if (options.push) console.log('  📤 Push mode: not yet implemented');
    console.log('  💡 Use MCP server for cross-session memory access in v1.0');
  });

program
  .command('status')
  .description('Show memory system status')
  .action(async () => {
    const memory = new MemoryCore({});
    await memory.initialize();
    const stats = await memory.getStats();
    console.log('📊 Memory Status:', stats);
  });

program.parse(process.argv);

// Default: start server if no command provided
if (!process.argv.slice(2).length) {
  console.log(`🚀 Starting AiderSync Memory MCP Server on default port ${DEFAULT_PORT}...`);
  startMCPServer(DEFAULT_PORT, false);
}