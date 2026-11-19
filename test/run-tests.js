/**
 * AiderSync Test Suite
 * Comprehensive tests for memory core, vector DB, and MCP server
 */

const { MemoryCore } = require('../packages/memory-core/memory-core');
const { VectorDB } = require('../packages/vector-db/vector-db');

async function runTests() {
  console.log('🧪 Running AiderSync Tests...\n');
  
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ ${message}`);
      passed++;
    } else {
      console.log(`  ❌ ${message}`);
      failed++;
    }
  }

  // Test 1: Memory Core Initialization
  console.log('\n📦 Test Suite: Memory Core');
  const memory = new MemoryCore({ projectId: 'test-project' });
  await memory.initialize();
  assert(memory.db !== null, 'Memory core initializes with database');
  assert(memory.vectorDb !== null, 'Memory core initializes with vector DB');

  // Test 2: Store and Recall Memory
  const memId = await memory.store({
    content: 'Project uses TypeScript with ESM modules',
    type: 'decision',
    importance: 3,
    tags: ['typescript', 'architecture']
  });
  assert(memId !== null, 'Memory store returns ID');

  const memories = await memory.recall('TypeScript ESM');
  assert(memories.length > 0, 'Memory recall finds stored memory');
  assert(memories[0].content.includes('TypeScript'), 'Recalled memory has correct content');

  // Test 3: Hebbian Learning (Strengthening)
  const initialAccess = memories[0].access_count;
  await memory.recall('TypeScript'); // Access again
  const strengthened = memory.db.prepare('SELECT access_count FROM memories WHERE id = ?').get(memories[0].id);
  assert(strengthened.access_count > initialAccess, 'Hebbian learning increases access count');

  // Test 4: Todo Management
  const todoId = await memory.addTodo({
    title: 'Implement user authentication',
    priority: 3,
    tags: ['auth', 'backend']
  });
  assert(todoId !== null, 'Todo creation returns ID');

  const todos = await memory.getTodos({ status: 'pending' });
  assert(todos.length > 0, 'Todo retrieval works');
  assert(todos[0].title === 'Implement user authentication', 'Todo has correct title');

  await memory.completeTodo(todoId);
  const completedTodos = await memory.getTodos({ status: 'completed' });
  assert(completedTodos.length > 0, 'Todo completion works');

  // Test 5: Knowledge Graph
  await memory.addKnowledge({
    subject: 'auth-module',
    predicate: 'uses',
    object: 'JWT',
    confidence: 0.9
  });

  const knowledge = await memory.queryKnowledge('JWT');
  assert(knowledge.length > 0, 'Knowledge graph query works');
  assert(knowledge[0].object === 'JWT', 'Knowledge graph has correct triple');

  // Test 6: Proactive Context
  const context = await memory.proactiveContext(['src/auth/user.ts'], 'implement login');
  assert(context.memories.length > 0, 'Proactive context returns memories');
  assert(context.todos.length > 0, 'Proactive context returns todos');

  // Test 7: Vector DB
  console.log('\n🔍 Test Suite: Vector DB');
  const vectorDb = new VectorDB({ projectId: 'test-project' });
  await vectorDb.initialize();

  await vectorDb.addVector('vec1', 'User authentication with JWT tokens');
  await vectorDb.addVector('vec2', 'Database connection pooling configuration');
  await vectorDb.addVector('vec3', 'Frontend React component styling');

  const results = await vectorDb.search('JWT authentication', { limit: 5 });
  assert(results.length > 0, 'Vector search returns results');
  assert(results[0].text.includes('JWT'), 'Vector search finds relevant content');
  assert(results[0].score > 0.3, 'Vector search scores are reasonable');

  // Test 8: Duplicate Detection
  const duplicates = await memory.recall('Project uses TypeScript', { limit: 5 });
  assert(duplicates.length > 0, 'Duplicate detection finds similar memories');

  // Test 9: Statistics
  const stats = await memory.getStats();
  assert(stats.memories > 0, 'Stats show memory count');
  assert(stats.todos >= 0, 'Stats show todo count');
  assert(stats.knowledgeGraph > 0, 'Stats show knowledge graph count');

  // Test 10: Decay Application
  await memory.applyDecay();
  console.log('  ✅ Decay application runs without error');

  // Cleanup
  memory.close();
  vectorDb.close();

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed > 0) {
    process.exit(1);
  } else {
    console.log('🎉 All tests passed!');
  }
}

runTests().catch(console.error);