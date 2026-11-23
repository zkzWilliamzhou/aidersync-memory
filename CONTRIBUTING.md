# Contributing to AiderSync Memory

Thank you for your interest in contributing to AiderSync Memory! This document provides guidelines and instructions for contributing.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Style](#code-style)
- [Testing](#testing)
- [Security](#security)
- [Pull Request Process](#pull-request-process)
- [Release Process](#release-process)

## Code of Conduct

This project adheres to the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

### Setup

```bash
# Fork and clone the repository
git clone https://github.com/your-username/aidersync-memory.git
cd aidersync-memory

# Install dependencies
npm install

# Run tests to verify setup
npm test
```

## Development Workflow

### Branch Naming Convention

- `feature/<short-description>` - New features
- `fix/<short-description>` - Bug fixes
- `docs/<short-description>` - Documentation updates
- `refactor/<short-description>` - Code refactoring
- `test/<short-description>` - Test additions/improvements

### Commit Message Format

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `revert`

Example:
```
feat(memory): add Hebbian learning for memory strengthening

- Implement access count tracking
- Add decay factor calculation
- Update recall ranking algorithm

Closes #123
```

## Code Style

### Linting and Formatting

```bash
# Run ESLint
npx eslint . --ext .js

# Check formatting with Prettier
npx prettier --check .

# Auto-fix formatting
npx prettier --write .
```

### Guidelines

- Use ES modules (ESM) syntax
- Write JSDoc comments for all public APIs
- Use meaningful variable and function names
- Keep functions small and focused
- Avoid side effects in pure functions
- Use `const` by default, `let` when reassignment is needed
- Handle errors explicitly

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npx jest --coverage
```

### Writing Tests

- Place test files in the `test/` directory
- Name test files as `*-test.js`
- Use descriptive test names
- Test both happy paths and edge cases
- Mock external dependencies

Example test structure:
```javascript
const { MemoryCore } = require('../packages/memory-core/memory-core');

describe('MemoryCore', () => {
  let memory;

  beforeEach(async () => {
    memory = new MemoryCore({ projectId: 'test' });
    await memory.initialize();
  });

  afterEach(() => {
    memory.close();
  });

  test('should store and recall memory', async () => {
    const id = await memory.store({ content: 'test', type: 'observation' });
    expect(id).toBeTruthy();
    
    const memories = await memory.recall('test');
    expect(memories.length).toBeGreaterThan(0);
  });
});
```

## Security

### Reporting Security Issues

Please report security vulnerabilities privately by emailing security@aidersync.dev. Do not open public issues for security problems.

### Security Practices

- Never commit secrets, API keys, or credentials
- Use `.env` files for local configuration (not committed)
- Run `npm audit` regularly
- Keep dependencies updated
- Use `better-sqlite3` with parameterized queries only

## Pull Request Process

1. **Fork** the repository and create your branch from `main`
2. **Develop** your changes with tests
3. **Run** the full test suite: `npm test`
4. **Run** linting: `npx eslint . --ext .js && npx prettier --check .`
5. **Run** security audit: `npm run audit`
6. **Commit** with conventional commit messages
7. **Push** to your fork
8. **Open** a Pull Request against `main`

### PR Requirements

- All tests pass
- Code follows style guidelines
- No security issues introduced
- Updated documentation if needed
- Linked issue in PR description
- Descriptive PR title and description

### Review Process

- At least one maintainer approval required
- CI checks must pass
- No merge conflicts
- Squash and merge preferred

## Release Process

Releases are automated via GitHub Actions when a GitHub Release is published:

1. Create a new release on GitHub with version tag (e.g., `v1.2.0`)
2. GitHub Actions runs tests, linting, and build
3. On success, publishes to npm
4. Generates release notes automatically

### Versioning

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** - Breaking changes
- **MINOR** - New features (backward compatible)
- **PATCH** - Bug fixes (backward compatible)

## Questions?

Feel free to open an issue for any questions about contributing!

---

Thank you for contributing to AiderSync Memory! 🚀