#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// 1. Syntax-check all JS / MJS files
const filesToCheck = [
  'scripts/sync-workspace.mjs',
  'src/server/workspace.mjs',
  'src/server/actions.mjs',
  'src/server/index.mjs',
  'dist/server.mjs',
  'src/ui/mcp-bridge.js',
  'src/ui/app.js',
];

for (const rel of filesToCheck) {
  const full = path.join(root, rel);
  execFileSync(process.execPath, ['--check', full], { stdio: 'inherit' });
}

// 2. Inline CSS + JS into self-contained dist/ui.html (function replacers avoid $&/$$ expansion)
const template = fs.readFileSync(path.join(root, 'src/ui/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');
const bridgeJs = fs.readFileSync(path.join(root, 'src/ui/mcp-bridge.js'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'src/ui/app.js'), 'utf8');

const safeInlineJs = (code) => code.replace(/<\/script>/gi, '<\\/script>');

const outHtml = template
  .replace('/*__INLINE_CSS__*/', () => css)
  .replace('/*__INLINE_JS_BRIDGE__*/', () => safeInlineJs(bridgeJs))
  .replace('/*__INLINE_JS_APP__*/', () => safeInlineJs(appJs))
  .replace(/\r\n/g, '\n');

const bytes = Buffer.byteLength(outHtml, 'utf8');
if (bytes > 1024 * 1024) {
  throw new Error(`dist/ui.html exceeds 1 MiB limit (${bytes} bytes)`);
}
if (outHtml.includes('/*__INLINE_')) {
  throw new Error('Unreplaced inline placeholder remained in dist/ui.html');
}
if (/<(script|link)\b[^>]+(?:src|href)\s*=\s*["']https?:\/\//i.test(outHtml)) {
  throw new Error('External http(s) script or stylesheet link detected in dist/ui.html');
}

const outPath = path.join(distDir, 'ui.html');
fs.writeFileSync(outPath, outHtml, 'utf8');
console.log(`Built dist/ui.html (${(bytes / 1024).toFixed(1)} KB) and verified ${filesToCheck.length} JS/MJS files.`);
