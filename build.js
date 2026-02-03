#!/usr/bin/env node
const ts = require('typescript');
const fs = require('fs');
const path = require('path');

console.log('Building AgentView CLI...');

// Read tsconfig
const configFile = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, './');

// Clear and recreate dist
if (fs.existsSync('dist')) {
  fs.rmSync('dist', { recursive: true });
}
fs.mkdirSync('dist');

// Create program
const program = ts.createProgram(['src/core.ts', 'src/cli.ts'], config.options);

// Emit
const result = program.emit();

if (result.diagnostics.length > 0) {
  console.error('Compilation errors:');
  result.diagnostics.forEach(d => {
    console.error(ts.flattenDiagnosticMessageText(d.messageText, '\n'));
  });
  process.exit(1);
}

console.log('✓ Build successful');
console.log('Output files:');
fs.readdirSync('dist').forEach(f => {
  const stats = fs.statSync(path.join('dist', f));
  console.log('  - ' + f + ' (' + stats.size + ' bytes)');
});
