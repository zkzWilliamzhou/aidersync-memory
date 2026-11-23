/**
 * AiderSync MCP Server
 * Model Context Protocol server for AI agent memory integration
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const { MemoryCore } = require('../memory-core/memory-core');

// Constants
const SERVER_NAME = 'aidersync-memory';
const SERVER_VERSION = '1.0.0';
const DEFAULT_PROJECT_ID = 'default';

class AiderSyncMCPServer {
  /**
   * @param {Object} options - Server options
   * @param {string} [options.projectId='default'] - Project ID for memory isolation
   */
  constructor(options = {}) {
    /** @type {import('../memory-core/memory-core').MemoryCore} */
    this.memoryCore = new MemoryCore({ projectId: options.projectId || DEFAULT_PROJECT_ID });
    /** @type {import('@modelcontextprotocol/sdk/server/index.js').Server} */
    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION
      },
      {
        capabilities: {
          tools: {}
        }
      }
    );
    
    this._setupTools();
  }

  _setupTools() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        // Memory tools
        {
          name: 'memory_store',
          description: 'Store a memory observation, decision, or learning',
          inputSchema: {
            type: 'object',
            properties: {
              content: { type: 'string', description: 'The memory content to store' },
              type: { type: 'string', enum: ['observation', 'decision', 'learning', 'preference', 'file_context'], default: 'observation' },
              importance: { type: 'integer', minimum: 1, maximum: 4, default: 1 },
              tags: { type: 'array', items: { type: 'string' }, default: [] },
              metadata: { type: 'object', default: {} }
            },
            required: ['content']
          }
        },
        {
          name: 'memory_recall',
          description: 'Recall memories using semantic search',
          inputSchema: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Search query for memories' },
              limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
              type: { type: 'string', enum: ['observation', 'decision', 'learning', 'preference', 'file_context'] },
              minImportance: { type: 'integer', minimum: 1, maximum: 4, default: 1 },
              tags: { type: 'array', items: { type: 'string' } }
            },
            required: ['query']
          }
        },
        {
          name: 'memory_update',
          description: 'Update an existing memory',
          inputSchema: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Memory ID to update' },
              content: { type: 'string' },
              importance: { type: 'integer', minimum: 1, maximum: 4 },
              tags: { type: 'array', items: { type: 'string' } },
              metadata: { type: 'object' }
            },
            required: ['id']
          }
        },
        {
          name: 'memory_delete',
          description: 'Delete a memory',
          inputSchema: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Memory ID to delete' }
            },
            required: ['id']
          }
        },
        {
          name: 'proactive_context',
          description: 'Get proactive context relevant to current work',
          inputSchema: {
            type: 'object',
            properties: {
              currentFiles: { type: 'array', items: { type: 'string' }, default: [] },
              currentTask: { type: 'string', description: 'Description of current task' }
            }
          }
        },
        {
          name: 'context_summary',
          description: 'Get summary of recent memories and decisions',
          inputSchema: {
            type: 'object',
            properties: {
              days: { type: 'integer', minimum: 1, maximum: 30, default: 7 }
            }
          }
        },
        {
          name: 'memory_stats',
          description: 'Get memory system statistics',
          inputSchema: { type: 'object', properties: {} }
        },

        // Todo tools
        {
          name: 'add_todo',
          description: 'Add a todo item',
          inputSchema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Todo title' },
              description: { type: 'string', default: '' },
              priority: { type: 'integer', minimum: 1, maximum: 4, default: 1 },
              tags: { type: 'array', items: { type: 'string' }, default: [] }
            },
            required: ['title']
          }
        },
        {
          name: 'list_todos',
          description: 'List todo items',
          inputSchema: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['pending', 'in_progress', 'completed'] },
              limit: { type: 'integer', minimum: 1, maximum: 100, default: 50 }
            }
          }
        },
        {
          name: 'complete_todo',
          description: 'Mark a todo as completed',
          inputSchema: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Todo ID' }
            },
            required: ['id']
          }
        },

        // Knowledge graph tools
        {
          name: 'kg_add',
          description: 'Add knowledge graph triple',
          inputSchema: {
            type: 'object',
            properties: {
              subject: { type: 'string' },
              predicate: { type: 'string' },
              object: { type: 'string' },
              confidence: { type: 'number', minimum: 0, maximum: 1, default: 1.0 },
              source: { type: 'string', default: 'manual' }
            },
            required: ['subject', 'predicate', 'object']
          }
        },
        {
          name: 'kg_query',
          description: 'Query knowledge graph',
          inputSchema: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Search query' }
            },
            required: ['query']
          }
        },

        // Advanced tools
        {
          name: 'forget',
          description: 'Suppress or correct a memory',
          inputSchema: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Memory ID to forget' },
              reason: { type: 'string', description: 'Reason for forgetting' }
            },
            required: ['id', 'reason']
          }
        },
        {
          name: 'set_reminder',
          description: 'Set a time-based or context-triggered reminder',
          inputSchema: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              trigger: { type: 'string', enum: ['time', 'context'], default: 'time' },
              time: { type: 'string', description: 'ISO datetime for time trigger' },
              context: { type: 'string', description: 'Context for context trigger' }
            },
            required: ['message']
          }
        },
        {
          name: 'memory_check_duplicate',
          description: 'Check if similar memory already exists',
          inputSchema: {
            type: 'object',
            properties: {
              content: { type: 'string' },
              threshold: { type: 'number', minimum: 0, maximum: 1, default: 0.8 }
            },
            required: ['content']
          }
        }
      ]
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        // Ensure memory core is initialized
        await this.memoryCore.initialize();

        switch (name) {
          // Memory tools
          case 'memory_store': {
            const id = await this.memoryCore.store({
              content: args.content,
              type: args.type,
              importance: args.importance,
              tags: args.tags,
              metadata: args.metadata
            });
            return { content: [{ type: 'text', text: `Memory stored with ID: ${id}` }] };
          }

          case 'memory_recall': {
            const memories = await this.memoryCore.recall(args.query, {
              limit: args.limit,
              type: args.type,
              minImportance: args.minImportance,
              tags: args.tags
            });
            return { content: [{ type: 'text', text: JSON.stringify(memories, null, 2) }] };
          }

          case 'memory_update': {
            // Update an existing memory - verify it exists first
            const existing = this.memoryCore._getById(args.id);
            if (!existing) {
              throw new Error(`Memory not found: ${args.id}`);
            }
            const updates = {};
            if (args.content !== undefined) updates.content = args.content;
            if (args.importance !== undefined) updates.importance = args.importance;
            if (args.tags !== undefined) updates.tags = args.tags;
            if (args.metadata !== undefined) updates.metadata = args.metadata;
            
            const now = Date.now();
            const setClauses = [];
            const params = [];
            if (updates.content !== undefined) { setClauses.push('content = ?'); params.push(updates.content); }
            if (updates.importance !== undefined) { setClauses.push('importance = ?'); params.push(updates.importance); }
            if (updates.tags !== undefined) { setClauses.push('tags = ?'); params.push(JSON.stringify(updates.tags)); }
            if (updates.metadata !== undefined) { setClauses.push('metadata = ?'); params.push(JSON.stringify(updates.metadata)); }
            setClauses.push('updated_at = ?'); params.push(now);
            params.push(args.id, this.memoryCore.projectId);
            
            this.memoryCore.db.prepare(`
              UPDATE memories SET ${setClauses.join(', ')} WHERE id = ? AND project_id = ?
            `).run(...params);
            
            return { content: [{ type: 'text', text: `Memory ${args.id} updated successfully` }] };
          }

          case 'memory_delete': {
            const existing = this.memoryCore._getById(args.id);
            if (!existing) {
              throw new Error(`Memory not found: ${args.id}`);
            }
            this.memoryCore.db.prepare('DELETE FROM memories WHERE id = ? AND project_id = ?').run(args.id, this.memoryCore.projectId);
            this.memoryCore.vectorDb.deleteVector(args.id);
            return { content: [{ type: 'text', text: `Memory ${args.id} deleted successfully` }] };
          }

          case 'proactive_context': {
            const context = await this.memoryCore.proactiveContext(args.currentFiles, args.currentTask);
            return { content: [{ type: 'text', text: JSON.stringify(context, null, 2) }] };
          }

          case 'context_summary': {
            const stats = await this.memoryCore.getStats();
            const recentMemories = await this.memoryCore.recall('recent work', { limit: 20 });
            const activeTodos = await this.memoryCore.getTodos({ status: 'pending' });
            
            return { 
              content: [{ 
                type: 'text', 
                text: JSON.stringify({
                  stats,
                  recentMemories: recentMemories.slice(0, 10),
                  activeTodos: activeTodos.slice(0, 10)
                }, null, 2) 
              }] 
            };
          }

          case 'memory_stats': {
            const stats = await this.memoryCore.getStats();
            return { content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }] };
          }

          // Todo tools
          case 'add_todo': {
            const id = await this.memoryCore.addTodo({
              title: args.title,
              description: args.description,
              priority: args.priority,
              tags: args.tags
            });
            return { content: [{ type: 'text', text: `Todo created with ID: ${id}` }] };
          }

          case 'list_todos': {
            const todos = await this.memoryCore.getTodos({
              status: args.status,
              limit: args.limit
            });
            return { content: [{ type: 'text', text: JSON.stringify(todos, null, 2) }] };
          }

          case 'complete_todo': {
            await this.memoryCore.completeTodo(args.id);
            return { content: [{ type: 'text', text: `Todo ${args.id} marked as completed` }] };
          }

          // Knowledge graph tools
          case 'kg_add': {
            const id = await this.memoryCore.addKnowledge({
              subject: args.subject,
              predicate: args.predicate,
              object: args.object,
              confidence: args.confidence,
              source: args.source
            });
            return { content: [{ type: 'text', text: `Knowledge added with ID: ${id}` }] };
          }

          case 'kg_query': {
            const knowledge = await this.memoryCore.queryKnowledge(args.query);
            return { content: [{ type: 'text', text: JSON.stringify(knowledge, null, 2) }] };
          }

          // Advanced tools
          case 'forget': {
            const existing = this.memoryCore._getById(args.id);
            if (!existing) {
              throw new Error(`Memory not found: ${args.id}`);
            }
            // Mark as forgotten by setting type to 'forgotten' and adding reason to metadata
            const metadata = JSON.parse(existing.metadata || '{}');
            metadata.forgotten = true;
            metadata.forgottenReason = args.reason;
            metadata.forgottenAt = Date.now();
            
            this.memoryCore.db.prepare(`
              UPDATE memories SET type = 'forgotten', metadata = ?, updated_at = ? WHERE id = ? AND project_id = ?
            `).run(JSON.stringify(metadata), Date.now(), args.id, this.memoryCore.projectId);
            
            return { content: [{ type: 'text', text: `Memory ${args.id} marked as forgotten: ${args.reason}` }] };
          }

          case 'set_reminder': {
            const reminder = {
              id: `rem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              message: args.message,
              trigger: args.trigger || 'time',
              time: args.time,
              context: args.context,
              createdAt: Date.now(),
              active: true
            };
            
            // Store reminder as a special memory type
            await this.memoryCore.store({
              content: `REMINDER: ${args.message}`,
              type: 'reminder',
              importance: 4,
              tags: ['reminder', args.trigger || 'time'],
              metadata: reminder
            });
            
            return { content: [{ type: 'text', text: `Reminder set: ${args.message}` }] };
          }

          case 'memory_check_duplicate': {
            const existing = await this.memoryCore.recall(args.content, { limit: 5 });
            const duplicates = existing.filter(m => {
              // Simple similarity check
              const similarity = this._calculateSimilarity(args.content, m.content);
              return similarity >= args.threshold;
            });
            return { content: [{ type: 'text', text: JSON.stringify(duplicates, null, 2) }] };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return { 
          content: [{ type: 'text', text: `Error: ${error.message}` }], 
          isError: true 
        };
      }
    });
  }

  _calculateSimilarity(text1, text2) {
    // Simple Jaccard similarity for duplicate detection
    const words1 = new Set(text1.toLowerCase().split(/\s+/));
    const words2 = new Set(text2.toLowerCase().split(/\s+/));
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    return intersection.size / union.size;
  }

  /**
   * Start the MCP server with stdio transport.
   * @returns {Promise<void>}
   */
  async start() {
    await this.memoryCore.initialize();
    
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    
    console.error('🚀 AiderSync MCP Server started');
  }
}

async function startMCPServer(port = 3030, dev = false) {
  // For stdio transport (used by Cursor, Claude Code)
  const server = new AiderSyncMCPServer({ projectId: process.env.AIDERSYNC_PROJECT_ID || DEFAULT_PROJECT_ID });
  await server.start();
}

module.exports = { AiderSyncMCPServer, startMCPServer };