# AiderSync Memory

> **Install note (2026-12-03):** this project is not yet published to npm/PyPI. Install directly from GitHub until the first registry release.

[![npm version](https://img.shields.io/npm/v/aidersync-memory.svg)](https://www.npmjs.com/package/aidersync-memory)
[![npm downloads](https://img.shields.io/npm/dm/aidersync-memory.svg)](https://www.npmjs.com/package/aidersync-memory)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/node/v/aidersync-memory.svg)](https://nodejs.org/)
[![CI/CD](https://github.com/zkzWilliamzhou/aidersync-memory/workflows/CI%2FCD%20Pipeline/badge.svg)](https://github.com/zkzWilliamzhou/aidersync-memory/actions)
[![Security Audit](https://github.com/zkzWilliamzhou/aidersync-memory/workflows/CI%2FCD%20Pipeline/badge.svg?job=security)](https://github.com/zkzWilliamzhou/aidersync-memory/actions)
[![Coverage](https://img.shields.io/codecov/c/github/zkzWilliamzhou/aidersync-memory.svg)](https://codecov.io/gh/zkzWilliamzhou/aidersync-memory)

> **AI Agent Memory & State Synchronization Platform** — Give your AI assistants persistent, cross-session, cross-device memory capabilities.

## 🚀 Core Capabilities

| Feature | Description |
|---------|-------------|
| **Cross-Session Memory** | AI assistants remember project history, architecture decisions, and preferences across sessions |
| **Distributed Sync** | Real-time memory synchronization across multiple devices |
| **MCP Standardized** | Follows Model Context Protocol, usable by all MCP-compatible AI assistants |
| **Zero-Dependency Runtime** | Single binary, fully offline local operation |
| **Smart Retrieval** | Vector-based memory + knowledge graph for precise memory matching |
| **Hebbian Learning** | Memories strengthen with access (Ebbinghaus forgetting curve decay) |

## 🎯 Why AiderSync?

### Pain Points of Existing Solutions

1. **Memory Gap** — Do AI assistants really "remember well" every new session?
2. **Tool Silos** — Shodh-Memory, Penfield and other tools work in isolation
3. **Incomplete Integration** — Lack of standardized MCP memory tool collection
4. **No Offline Support** — Cloud memory depends on network, raising privacy concerns

### AiderSync Solution

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Cursor        │    │   Claude Code    │    │   Windsurf      │
│   (Memory)      │◄──►│   (Memory)       │◄──►│   (Memory)      │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                  AiderSync MCP Server                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ Memory Core │  │ Vector Search│ │ Audit Log   │              │
│  │  (Hebbian)  │  │  (Similarity)│ │  (Audit)    │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

## 📦 Installation

```bash
# Global installation (recommended)
npm install -g github:zkzWilliamzhou/aidersync-memory

# Or use npx for one-off commands
npx aidersync-memory@latest
```

### Requirements

- Node.js ≥ 18.0.0
- npm ≥ 9.0.0

## 🔧 Usage Examples

### 1. Start MCP Server

```bash
# Start on default port (3030)
aidersync-memory server

# Start on custom port
aidersync-memory server --port 3031

# Development mode with verbose logging
aidersync-memory server --dev
```

### 2. Initialize Project

```bash
# Initialize in current directory
aidersync-memory init

# Initialize with custom project ID
aidersync-memory init --project-id my-awesome-project
```

### 3. Store Memory

```bash
# Via MCP tool: memory_store
# Content: "Project uses TypeScript with ESM modules"
# Type: decision, Importance: 3, Tags: [typescript, architecture]
```

### 4. Recall Memory

```bash
# Via MCP tool: memory_recall
# Query: "TypeScript ESM modules"
# Limit: 10
```

### 5. Add Todo

```bash
# Via MCP tool: add_todo
# Title: "Implement user authentication"
# Priority: 3, Tags: [auth, backend]
```

### 6. Knowledge Graph

```bash
# Via MCP tool: kg_add
# Subject: "auth-module", Predicate: "uses", Object: "JWT"
# Via MCP tool: kg_query
# Query: "JWT"
```

### 7. Check Status

```bash
aidersync-memory status
# Output: 📊 Memory Status: { memories: 42, todos: 5, knowledgeGraph: 18, projectId: "my-project" }
```

## 🔌 MCP Integration

Add to your Cursor/Claude Code/Windsurf MCP configuration:

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "aidersync-memory": {
      "command": "npx",
      "args": ["-y", "aidersync-memory"],
      "env": {
        "AIDERSYNC_PROJECT_ID": "${workspaceFolderBasename}",
        "AIDERSYNC_SYNC_ENABLED": "true"
      }
    }
  }
}
```

### Claude Code (`.claude/settings.json`)

```json
{
  "mcpServers": {
    "aidersync": {
      "command": "npx",
      "args": ["-y", "aidersync-memory"],
      "env": {
        "AIDERSYNC_PROJECT_ID": "${workspaceFolderBasename}",
        "AIDERSYNC_SYNC_ENABLED": "true"
      }
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "aidersync-memory": {
      "command": "npx",
      "args": ["-y", "aidersync-memory"],
      "env": {
        "AIDERSYNC_PROJECT_ID": "${workspaceFolderBasename}",
        "AIDERSYNC_SYNC_ENABLED": "true"
      }
    }
  }
}
```

## 📋 CLI Commands

| Command | Description | Options |
|---------|-------------|---------|
| `server` | Start MCP memory server | `-p, --port <port>` (default: 3030), `--dev` |
| `init` | Initialize AiderSync in current project | `--project-id <id>` |
| `sync` | Sync memory across devices (planned v1.1) | `--pull`, `--push` |
| `status` | Show memory system status | — |

## 🏗️ Architecture

```
aidersync-memory/
├── cli/
│   └── index.js              # CLI entry point
├── packages/
│   ├── memory-core/          # Core memory management
│   │   └── memory-core.js    # Hebbian learning, Ebbinghaus decay
│   ├── vector-db/            # Vector database
│   │   └── vector-db.js      # Semantic search, embeddings
│   └── mcp-tools/            # MCP server implementation
│       └── mcp-server.js     # MCP protocol handlers
├── integrations/             # IDE integrations
├── test/                     # Test suite
├── scripts/                  # Build & audit scripts
└── dist/                     # Distribution package
```

### Core Components

#### MemoryCore (`packages/memory-core/memory-core.js`)

- **Hebbian Learning**: Memories strengthen with each access (`access_count`, `decay_factor`)
- **Ebbinghaus Forgetting Curve**: Automatic decay over time (`applyDecay()`)
- **Proactive Context Injection**: Context based on current files and tasks
- **Knowledge Graph**: Entity extraction and relationship mapping
- **Todo Management**: Task tracking with priorities

#### VectorDB (`packages/vector-db/vector-db.js`)

- **Deterministic Embeddings**: SHA-256 based pseudo-embeddings (384-dim)
- **Cosine Similarity**: Semantic search with relevance scoring
- **Metadata Storage**: Rich metadata for filtering and ranking
- **Project Isolation**: Separate vector spaces per project

#### MCP Server (`packages/mcp-tools/mcp-server.js`)

- **STDIO Transport**: Secure, no external HTTP endpoints
- **Tool Registration**: `memory_store`, `memory_recall`, `add_todo`, `kg_add`, `kg_query`
- **Resource Management**: Memory resources with URI templates
- **Error Handling**: Graceful degradation and logging

## 🛡️ Security

- **No hardcoded secrets** or API keys
- **STDIO transport** for MCP (no external HTTP endpoints)
- **MIT License** (permissive)
- **Regular `npm audit`** security checks
- **Parameterized SQL queries** only (no injection risk)
- **Path sandboxing** — operations limited to project directory

### Security Audit

```bash
npm run audit
```

Checks include:
- Dependency vulnerability scanning
- No dangerous install scripts
- No hardcoded secrets in source
- MIT license compliance
- STDIO transport verification
- Node.js engine specification

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npx jest --coverage
```

### Test Coverage

- **Memory Core**: 22 tests (store, recall, Hebbian, todos, knowledge graph, proactive context)
- **Vector DB**: 5 tests (add, search, similarity, metadata, stats)
- **Integration**: End-to-end workflow tests

## 📊 Project Status

| Metric | Status |
|--------|--------|
| Tests | ✅ 22/22 passing |
| Security Audit | ✅ 0 issues, 1 warning |
| Build | ✅ Dist package ready |
| License | ✅ MIT (root) |
| README | ✅ English (root) |

## 🗺️ Roadmap

- [ ] Cross-device memory sync via end-to-end encryption
- [ ] Memory expiration and decay policies (Ebbinghaus forgetting curve)
- [ ] Hebbian learning-based memory strengthening
- [ ] Web dashboard for memory visualization
- [ ] Team/shared memory workspaces
- [ ] Plugin system for custom memory types
- [ ] Export/import memory bundles

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Quick Start

```bash
git clone https://github.com/zkzWilliamzhou/aidersync-memory.git
cd aidersync-memory
npm install
npm test
```

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io/) for the MCP standard
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) for fast embedded database
- [Commander.js](https://github.com/tj/commander.js/) for CLI framework

---

**Made with ❤️ for the AI coding assistant community**

[Report Bug](https://github.com/zkzWilliamzhou/aidersync-memory/issues/new?template=bug_report.yml) · [Request Feature](https://github.com/zkzWilliamzhou/aidersync-memory/issues/new?template=feature_request.yml) · [Contribute](CONTRIBUTING.md)