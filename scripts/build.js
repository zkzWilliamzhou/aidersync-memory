#!/usr/bin/env node
/**
 * AiderSync Build Script
 * Prepares the package for publishing
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Constants
const DIST_SUBDIR = 'dist';
const REQUIRED_FILES = [
  'cli/index.js',
  'packages/memory-core/memory-core.js',
  'packages/vector-db/vector-db.js',
  'packages/mcp-tools/mcp-server.js',
  'README.md',
  'LICENSE'
];
const FILES_TO_COPY = [
  'cli',
  'packages',
  'integrations',
  'README.md',
  'LICENSE',
  'package.json'
];
const SCRIPTS_TO_REMOVE = ['test', 'dev', 'audit'];

console.log('🔨 Building AiderSync...\n');

const rootDir = path.join(__dirname, '..');
const packageJsonPath = path.join(rootDir, 'package.json');

if (!fs.existsSync(packageJsonPath)) {
  console.error('❌ package.json not found');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

/**
 * Verify that all required files exist in the project root.
 * @returns {void}
 */
function verifyRequiredFiles() {
  for (const file of REQUIRED_FILES) {
    const fullPath = path.join(rootDir, file);
    if (!fs.existsSync(fullPath)) {
      console.error(`❌ Required file missing: ${file}`);
      process.exit(1);
    }
    console.log(`  ✅ ${file}`);
  }
}

/**
 * Verify the CLI entry point has a shebang.
 * @returns {void}
 */
function verifyCLIShebang() {
  const cliPath = path.join(rootDir, 'cli', 'index.js');
  const cliContent = fs.readFileSync(cliPath, 'utf8');
  if (!cliContent.startsWith('#!/usr/bin/env node')) {
    console.error('❌ CLI entry point missing shebang');
    process.exit(1);
  }
  console.log('  ✅ CLI has shebang');
}

/**
 * Run the test suite.
 * @returns {void}
 */
function runTests() {
  console.log('\n🧪 Running tests...');
  try {
    execSync('node test/run-tests.js', { cwd: rootDir, stdio: 'inherit' });
    console.log('  ✅ Tests passed');
  } catch (e) {
    console.error('❌ Tests failed');
    process.exit(1);
  }
}

/**
 * Run the security audit script.
 * @returns {void}
 */
function runAudit() {
  console.log('\n🔒 Running security audit...');
  try {
    execSync('node scripts/audit.js', { cwd: rootDir, stdio: 'inherit' });
    console.log('  ✅ Security audit passed');
  } catch (e) {
    console.error('❌ Security audit failed');
    process.exit(1);
  }
}

/**
 * Create the dist directory and copy files for publishing.
 * @returns {void}
 */
function createDist() {
  const distDir = path.join(rootDir, DIST_SUBDIR);
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true });
  }
  fs.mkdirSync(distDir, { recursive: true });

  for (const file of FILES_TO_COPY) {
    const src = path.join(rootDir, file);
    const dest = path.join(distDir, file);

    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.copyFileSync(src, dest);
    }
    console.log(`  📦 Copied ${file} to dist/`);
  }

  const distPkg = { ...pkg };
  delete distPkg.devDependencies;
  for (const script of SCRIPTS_TO_REMOVE) {
    delete distPkg.scripts[script];
  }

  fs.writeFileSync(
    path.join(distDir, 'package.json'),
    JSON.stringify(distPkg, null, 2)
  );
  console.log('  📦 Updated package.json for publishing');
}

verifyRequiredFiles();
verifyCLIShebang();
runTests();
runAudit();
createDist();

console.log('\n✅ Build completed successfully!');
console.log(`📦 Package ready in ${path.join(rootDir, DIST_SUBDIR)}`);
console.log(`\nTo publish: cd ${DIST_SUBDIR} && npm publish`);