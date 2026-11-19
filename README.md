# AiderSync - AI Agent Memory & State Synchronization Platform

![npm version](https://img.shields.io/npm/v/aidersync-memory.svg)

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-brightgreen.svg)

Distributed memory and state synchronization platform for AI coding assistants, giving CLAUDE/Cursor and other AI assistants persistent, cross-session, cross-device memory capabilities.

## 🚀 Core Capabilities

- **Cross-Session Memory**: AI assistants remember project history, architecture decisions, and preferences across sessions
- **Distributed Sync**: Real-time memory synchronization across multiple devices
- **MCP Standardized**: Follows Model Context Protocol, usable by all MCP-compatible AI assistants
- **Zero-Dependency Runtime**: Single binary, fully offline local operation
- **Smart Retrieval**: Vector-based memory + knowledge graph for precise memory matching

## 🎯 Why AiderSync?

### Pain Points of Existing Solutions

1. **Memory Gap**: Do AI assistants really "remember well" every new session?
2. **Tool Silos**: Shodh-Memory, Penfield and other tools work in isolation
3. **Incomplete Integration**: Lack of standardized MCP memory tool collection
4. **No Offline Support**: Cloud memory depends on network, raising privacy concerns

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
npm install -g aidersync-memory
# Or use npx
npx aidersync-memory@latest
```

## 🔧 Usage Examples

### 1. Start MCP Server

```bash
aidersync-server
# Default MCP server starts on port 3030
```

### 2. Initialize Project

```bash
aidersync-memory init
# Or with project ID
aidersync-memory init --project-id my-project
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

## 🔌 MCP Integration

Add to your Cursor/Claude Code/Windsurf MCP configuration:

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

Or use the integration file:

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

## 📋 CLI Commands

| Command | Description |
|---------|-------------|
| `server` | Start MCP memory server |
| `init` | Initialize AiderSync in current project |
| `sync` | Sync memory across devices |
| `status` | Show memory system status |

## 🛡️ Security

- No hardcoded secrets or API keys
- Uses stdio transport for MCP (no external HTTP endpoints)
- MIT License (permissive)
- Regular `npm audit` security checks

## 📜 License

MIT License

## 🗺️ Roadmap

- [ ] Cross-device memory sync via end-to-end encryption
- [ ] Memory expiration and decay policies (Ebbinghaus forgetting curve)
- [ ] Hebbian learning-based memory strengthening
- [ ] Web dashboard for memory visualization
- [ ] Team/shared memory workspaces