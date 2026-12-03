/**
 * AiderSync Vector Database
 * Lightweight vector database using SQLite with vector extensions
 * Supports semantic search for memory retrieval
 */

const Database = require('better-sqlite3');
const path = require('path');
const crypto = require('crypto');

class VectorDB {
  constructor(options = {}) {
    this.projectId = options.projectId || 'default';
    this.dbPath = options.dbPath || path.join(process.cwd(), '.aidersync', `${this.projectId}_vectors.db`);
    this.db = null;
    this.embeddingDim = 384; // Using simple hash-based embeddings
  }

  async initialize() {
    const fs = require('fs');
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(this.dbPath);
    this._createTables();
    
    console.log(`🔍 Vector DB initialized for project: ${this.projectId}`);
    return this;
  }

  _createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS vectors (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        vector BLOB NOT NULL,
        text TEXT NOT NULL,
        metadata TEXT DEFAULT '{}',
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_vectors_project ON vectors(project_id);
    `);
  }

  // Simple hash-based embedding (in production, use proper embeddings)
  _generateEmbedding(text) {
    // Create a deterministic pseudo-embedding from text hash
    const hash = crypto.createHash('sha256').update(text).digest();
    const embedding = new Float32Array(this.embeddingDim);
    
    // Use hash bytes to generate pseudo-random but deterministic values
    for (let i = 0; i < this.embeddingDim; i++) {
      const byteIndex = i % hash.length;
      embedding[i] = (hash[byteIndex] - 128) / 128; // Normalize to [-1, 1]
    }
    
    // Add some semantic features based on keywords
    const keywords = [
      'auth', 'database', 'api', 'test', 'config', 'deploy', 'security',
      'performance', 'bug', 'feature', 'refactor', 'documentation'
    ];
    
    for (let i = 0; i < keywords.length && i < this.embeddingDim; i++) {
      if (text.toLowerCase().includes(keywords[i])) {
        embedding[i] += 0.5;
      }
    }
    
    // Normalize
    const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    if (norm > 0) {
      for (let i = 0; i < this.embeddingDim; i++) {
        embedding[i] /= norm;
      }
    }
    
    return Buffer.from(embedding.buffer);
  }

  _cosineSimilarity(vec1, vec2) {
    const a = new Float32Array(vec1.buffer);
    const b = new Float32Array(vec2.buffer);
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < this.embeddingDim; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async addVector(id, text, metadata = {}) {
    const vector = this._generateEmbedding(text);
    const now = Date.now();
    
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO vectors (id, project_id, vector, text, metadata, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(id, this.projectId, vector, text, JSON.stringify(metadata), now);
    return id;
  }

  async search(query, options = {}) {
    const { projectId, limit = 10, minScore = 0.0 } = options;
    const targetProjectId = projectId || this.projectId;
    
    const queryVector = this._generateEmbedding(query);
    
    const vectors = this.db.prepare(`
      SELECT id, vector, text, metadata FROM vectors WHERE project_id = ?
    `).all(targetProjectId);
    
    const results = [];
    for (const row of vectors) {
      const similarity = this._cosineSimilarity(queryVector, row.vector);
      if (similarity >= minScore) {
        results.push({
          id: row.id,
          text: row.text,
          metadata: JSON.parse(row.metadata || '{}'),
          score: similarity
        });
      }
    }
    
    // Sort by similarity descending
    results.sort((a, b) => b.score - a.score);
    
    return results.slice(0, limit);
  }

  async updateMetadata(id, metadata) {
    const row = this.db.prepare('SELECT metadata FROM vectors WHERE id = ? AND project_id = ?').get(id, this.projectId);
    if (!row) return false;
    
    const currentMeta = JSON.parse(row.metadata || '{}');
    const newMeta = { ...currentMeta, ...metadata };
    
    this.db.prepare(`
      UPDATE vectors SET metadata = ? WHERE id = ? AND project_id = ?
    `).run(JSON.stringify(newMeta), id, this.projectId);
    
    return true;
  }

  async deleteVector(id) {
    this.db.prepare('DELETE FROM vectors WHERE id = ? AND project_id = ?').run(id, this.projectId);
  }

  async getStats() {
    const count = this.db.prepare('SELECT COUNT(*) as count FROM vectors WHERE project_id = ?').get(this.projectId);
    return { vectors: count.count };
  }

  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = { VectorDB };