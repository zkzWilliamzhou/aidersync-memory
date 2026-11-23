/**
 * AiderSync Memory Core
 * Core memory management with Hebbian learning and Ebbinghaus forgetting
 */

const Database = require('better-sqlite3');
const path = require('path');
const { VectorDB } = require('../vector-db/vector-db');

// Constants
const DEFAULT_PROJECT_ID = 'default';
const MEMORY_TYPE_OBSERVATION = 'observation';
const MEMORY_TYPE_DECISION = 'decision';
const MEMORY_TYPE_LEARNING = 'learning';
const MEMORY_TYPE_PREFERENCE = 'preference';
const MEMORY_TYPE_FILE_CONTEXT = 'file_context';
const MEMORY_TYPE_FORGOTTEN = 'forgotten';
const MEMORY_TYPE_REMINDER = 'reminder';
const TODO_STATUS_PENDING = 'pending';
const TODO_STATUS_COMPLETED = 'completed';
const MAX_KNOWLEDGE_RESULTS = 20;
const HEBBIAN_STRENGTHEN_FACTOR = 1.05;
const MAX_DECAY_FACTOR = 2.0;
const MIN_DECAY_FACTOR = 0.1;
const DECAY_THRESHOLD_DAYS = 1;

class MemoryCore {
  /**
   * @param {Object} options - Initialization options
   * @param {string} [options.projectId='default'] - Project ID for memory isolation
   * @param {string} [options.dbPath] - Custom database path
   */
  constructor(options = {}) {
    /** @type {string} */
    this.projectId = options.projectId || DEFAULT_PROJECT_ID;
    /** @type {string} */
    this.dbPath = options.dbPath || path.join(process.cwd(), '.aidersync', `${this.projectId}.db`);
    /** @type {VectorDB} */
    this.vectorDb = new VectorDB({ projectId: this.projectId });
    /** @type {Database|null} */
    this.db = null;
  }

  /**
   * Initialize the memory core with database and vector store.
   * @returns {Promise<MemoryCore>} The MemoryCore instance for chaining
   */
  async initialize() {
    // Ensure directory exists
    const fs = require('fs');
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(this.dbPath);
    this._createTables();
    await this.vectorDb.initialize();
    
    console.log(`🧠 Memory core initialized for project: ${this.projectId}`);
    return this;
  }

  _createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT DEFAULT 'observation',
        importance INTEGER DEFAULT 1,
        tags TEXT DEFAULT '[]',
        metadata TEXT DEFAULT '{}',
        access_count INTEGER DEFAULT 0,
        last_accessed INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        decay_factor REAL DEFAULT 1.0
      );

      CREATE INDEX IF NOT EXISTS idx_memories_project ON memories(project_id);
      CREATE INDEX IF NOT EXISTS idx_memories_type ON memories(type);
      CREATE INDEX IF NOT EXISTS idx_memories_importance ON memories(importance);
      CREATE INDEX IF NOT EXISTS idx_memories_accessed ON memories(last_accessed);

      CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'pending',
        priority INTEGER DEFAULT 1,
        tags TEXT DEFAULT '[]',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        completed_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_todos_project ON todos(project_id);
      CREATE INDEX IF NOT EXISTS idx_todos_status ON todos(status);

      CREATE TABLE IF NOT EXISTS knowledge_graph (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        predicate TEXT NOT NULL,
        object TEXT NOT NULL,
        confidence REAL DEFAULT 1.0,
        source TEXT,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_kg_project ON knowledge_graph(project_id);
      CREATE INDEX IF NOT EXISTS idx_kg_subject ON knowledge_graph(subject);
      CREATE INDEX IF NOT EXISTS idx_kg_object ON knowledge_graph(object);
    `);
  }

  // Memory storage with automatic vectorization
  /**
   * Store a memory with automatic vectorization and knowledge graph extraction.
   * @param {Object} memory - Memory object to store
   * @param {string} memory.content - The memory content
   * @param {string} [memory.type='observation'] - Memory type (observation, decision, learning, preference, file_context)
   * @param {number} [memory.importance=1] - Importance level (1-4)
   * @param {string[]} [memory.tags=[]] - Tags for categorization
   * @param {Object} [memory.metadata={}] - Additional metadata
   * @param {string} [memory.id] - Custom ID (auto-generated if not provided)
   * @returns {Promise<string>} The memory ID
   */
  async store(memory) {
    const id = memory.id || `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    
    const stmt = this.db.prepare(`
      INSERT INTO memories (id, project_id, content, type, importance, tags, metadata, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      this.projectId,
      memory.content,
      memory.type || 'observation',
      memory.importance || 1,
      JSON.stringify(memory.tags || []),
      JSON.stringify(memory.metadata || {}),
      now,
      now
    );

    // Vectorize and store in vector DB
    await this.vectorDb.addVector(id, memory.content, {
      projectId: this.projectId,
      type: memory.type || 'observation',
      importance: memory.importance || 1
    });

    // Extract entities for knowledge graph
    await this._extractEntities(id, memory.content);

    return id;
  }

  // Memory recall with Hebbian strengthening
  /**
   * Recall memories using semantic search with Hebbian strengthening.
   * @param {string} query - Search query
   * @param {Object} [options] - Recall options
   * @param {number} [options.limit=10] - Maximum results to return
   * @param {string} [options.type] - Filter by memory type
   * @param {number} [options.minImportance=1] - Minimum importance level
   * @param {string[]} [options.tags] - Filter by tags (must match at least one)
   * @returns {Promise<Array<Object>} Array of matching memories
   */
  async recall(query, options = {}) {
    const { limit = 10, type, minImportance = 1, tags } = options;
    
    // Semantic search via vector DB
    const vectorResults = await this.vectorDb.search(query, {
      projectId: this.projectId,
      limit: limit * 2,
      minScore: 0.05
    });

    // Get full memory records from vector results
    const memories = [];
    const seenIds = new Set();
    for (const result of vectorResults) {
      const memory = this._getById(result.id);
      if (memory && !seenIds.has(memory.id)) {
        seenIds.add(memory.id);
        // Apply filters
        if (type && memory.type !== type) continue;
        if (memory.importance < minImportance) continue;
        if (tags && tags.length > 0) {
          const memTags = JSON.parse(memory.tags || '[]');
          if (!tags.some(t => memTags.includes(t))) continue;
        }
        
        // Hebbian learning: strengthen on access
        this._strengthenMemory(memory.id);
        memories.push(memory);
        
        if (memories.length >= limit) break;
      }
    }

    // Fallback: text-based search if vector search returned no results
    if (memories.length === 0) {
      const fallbackMemories = this.db.prepare(`
        SELECT * FROM memories 
        WHERE project_id = ? AND (content LIKE ? OR content LIKE ?)
        ORDER BY importance DESC, created_at DESC
        LIMIT ?
      `).all(this.projectId, `%${query}%`, `%${query.split(' ').join('%')}%`, limit);
      
      for (const memory of fallbackMemories) {
        if (type && memory.type !== type) continue;
        if (memory.importance < minImportance) continue;
        if (tags && tags.length > 0) {
          const memTags = JSON.parse(memory.tags || '[]');
          if (!tags.some(t => memTags.includes(t))) continue;
        }
        
        this._strengthenMemory(memory.id);
        memories.push(memory);
      }
    }

    return memories;
  }

  // Proactive context injection based on current work
  /**
   * Get proactive context relevant to current work files and task.
   * @param {string[]} currentFiles - List of current file paths
   * @param {string} [currentTask] - Description of current task
   * @returns {Promise<Object>} Context object with memories, todos, and knowledge
   */
  async proactiveContext(currentFiles, currentTask) {
    const context = {
      memories: [],
      todos: [],
      knowledge: []
    };

    // Find relevant memories based on current files
    for (const file of currentFiles) {
      const fileMemories = await this.recall(file, { limit: 5, type: 'file_context' });
      context.memories.push(...fileMemories);
    }

    // Find relevant memories based on task description
    if (currentTask) {
      const taskMemories = await this.recall(currentTask, { limit: 10 });
      context.memories.push(...taskMemories);
    }

    // Get active todos
    context.todos = this._getActiveTodos();

    // Get relevant knowledge graph entries
    context.knowledge = await this._getRelevantKnowledge(currentFiles, currentTask);

    // Deduplicate and rank by relevance
    context.memories = this._deduplicateAndRank(context.memories);

    return context;
  }

  // Task management
  async addTodo(todo) {
    const id = `todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    
    const stmt = this.db.prepare(`
      INSERT INTO todos (id, project_id, title, description, status, priority, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      this.projectId,
      todo.title,
      todo.description || '',
      todo.status || 'pending',
      todo.priority || 1,
      JSON.stringify(todo.tags || []),
      now,
      now
    );

    return id;
  }

  async getTodos(options = {}) {
    const { status, limit = 50 } = options;
    let query = 'SELECT * FROM todos WHERE project_id = ?';
    const params = [this.projectId];
    
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY priority DESC, created_at ASC LIMIT ?';
    params.push(limit);
    
    return this.db.prepare(query).all(...params);
  }

  async completeTodo(id) {
    const now = Date.now();
    const stmt = this.db.prepare(`
      UPDATE todos SET status = 'completed', completed_at = ?, updated_at = ? WHERE id = ? AND project_id = ?
    `);
    return stmt.run(now, now, id, this.projectId);
  }

  // Knowledge graph management
  async addKnowledge(triple) {
    const id = `kg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = Date.now();
    
    const stmt = this.db.prepare(`
      INSERT INTO knowledge_graph (id, project_id, subject, predicate, object, confidence, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      this.projectId,
      triple.subject,
      triple.predicate,
      triple.object,
      triple.confidence || 1.0,
      triple.source || 'manual',
      now
    );

    return id;
  }

  async queryKnowledge(query) {
    // Simple text search in knowledge graph
    return this.db.prepare(`
      SELECT * FROM knowledge_graph 
      WHERE project_id = ? AND (subject LIKE ? OR predicate LIKE ? OR object LIKE ?)
      ORDER BY confidence DESC LIMIT 20
    `).all(this.projectId, `%${query}%`, `%${query}%`, `%${query}%`);
  }

  // Statistics
  async getStats() {
    const memoryCount = this.db.prepare('SELECT COUNT(*) as count FROM memories WHERE project_id = ?').get(this.projectId);
    const todoCount = this.db.prepare('SELECT COUNT(*) as count FROM todos WHERE project_id = ?').get(this.projectId);
    const kgCount = this.db.prepare('SELECT COUNT(*) as count FROM knowledge_graph WHERE project_id = ?').get(this.projectId);
    
    return {
      memories: memoryCount.count,
      todos: todoCount.count,
      knowledgeGraph: kgCount.count,
      projectId: this.projectId
    };
  }

  // Private methods
  _getById(id) {
    return this.db.prepare('SELECT * FROM memories WHERE id = ? AND project_id = ?').get(id, this.projectId);
  }

  _strengthenMemory(id) {
    const now = Date.now();
    const memory = this._getById(id);
    if (!memory) return;

    // Hebbian strengthening: increase access count, update last_accessed
    const newAccessCount = memory.access_count + 1;
    const newDecayFactor = Math.min(2.0, memory.decay_factor * 1.05); // Strengthen slightly
    
    this.db.prepare(`
      UPDATE memories 
      SET access_count = ?, last_accessed = ?, decay_factor = ?, updated_at = ?
      WHERE id = ?
    `).run(newAccessCount, now, newDecayFactor, now, id);

    // Update vector DB with new importance
    this.vectorDb.updateMetadata(id, { 
      accessCount: newAccessCount,
      decayFactor: newDecayFactor
    });
  }

  _getActiveTodos() {
    return this.db.prepare(`
      SELECT * FROM todos WHERE project_id = ? AND status != 'completed'
      ORDER BY priority DESC, created_at ASC LIMIT 20
    `).all(this.projectId);
  }

  async _getRelevantKnowledge(files, task) {
    const queries = [...files];
    if (task) queries.push(task);
    
    const knowledge = new Set();
    for (const query of queries) {
      const results = await this.queryKnowledge(query);
      if (!results) continue;
      results.forEach(r => knowledge.add(JSON.stringify(r)));
    }
    
    return Array.from(knowledge).map(k => JSON.parse(k)).slice(0, 20);
  }

  _deduplicateAndRank(memories) {
    const seen = new Set();
    return memories
      .filter(m => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      })
      .sort((a, b) => {
        // Rank by: importance * decay_factor * (1 / (1 + days_since_access))
        const aScore = a.importance * a.decay_factor / (1 + (Date.now() - a.last_accessed) / (1000 * 60 * 60 * 24));
        const bScore = b.importance * b.decay_factor / (1 + (Date.now() - b.last_accessed) / (1000 * 60 * 60 * 24));
        return bScore - aScore;
      });
  }

  async _extractEntities(memoryId, content) {
    // Simple entity extraction - in production would use NLP
    const entities = content.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
    const techTerms = content.match(/\b(?:TypeScript|JavaScript|React|Node|Python|API|REST|GraphQL|JWT|OAuth|SQL|NoSQL|Docker|Kubernetes|AWS|GCP|Azure)\b/gi) || [];
    
    const allEntities = [...new Set([...entities, ...techTerms])];
    
    for (const entity of allEntities.slice(0, 10)) {
      await this.addKnowledge({
        subject: memoryId,
        predicate: 'mentions',
        object: entity,
        confidence: 0.8,
        source: 'auto_extraction'
      });
    }
  }

  // Apply Ebbinghaus forgetting curve decay
  async applyDecay() {
    const now = Date.now();
    const memories = this.db.prepare('SELECT * FROM memories WHERE project_id = ?').all(this.projectId);
    
    for (const memory of memories) {
      const daysSinceAccess = (now - memory.last_accessed) / (1000 * 60 * 60 * 24);
      if (daysSinceAccess > 1) {
        // Ebbinghaus forgetting: exponential decay
        const newDecayFactor = Math.max(0.1, memory.decay_factor * Math.exp(-0.1 * daysSinceAccess));
        
        this.db.prepare(`
          UPDATE memories SET decay_factor = ?, updated_at = ? WHERE id = ?
        `).run(newDecayFactor, now, memory.id);
      }
    }
  }

  close() {
    if (this.db) {
      this.db.close();
    }
    this.vectorDb.close();
  }
}

module.exports = { MemoryCore };