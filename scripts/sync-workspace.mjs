#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';
const MAX_CONVERSATIONS = 2000;
const MAX_RECENT = 30;
const POSIX_TRIVIAL_DIRS = new Set([
  '/',
  '/tmp',
  '/private/tmp',
  '/var',
  '/private/var',
  '/Applications',
  '/System',
  '/Library',
  '/usr',
  '/bin',
  '/sbin',
  '/etc',
  '/private/etc',
]);

function normalizeWinPath(input) {
  if (typeof input !== 'string') return '';
  let trimmed = input.trim();
  if (!trimmed || trimmed.includes('\0')) return '';
  if (trimmed === '~') {
    trimmed = os.homedir();
  } else if (trimmed.startsWith('~/') || (IS_WIN && trimmed.startsWith('~\\'))) {
    trimmed = path.join(os.homedir(), trimmed.slice(2));
  }
  if (IS_WIN && /^[a-zA-Z]:$/.test(trimmed)) {
    trimmed = `${trimmed}\\`;
  }
  let resolved = path.resolve(trimmed);
  if (IS_WIN) {
    resolved = resolved.replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`);
    if (/^[A-Z]:\\+$/.test(resolved)) {
      return `${resolved.slice(0, 2)}\\`;
    }
    resolved = resolved.replace(/[\\/]+$/, '');
  } else if (resolved.length > 1) {
    resolved = resolved.replace(/\/+$/, '');
  }
  return resolved;
}

function fromFileUri(uri) {
  if (typeof uri !== 'string' || !uri.trim()) return '';
  let trimmed = uri.trim();
  if (!trimmed.toLowerCase().startsWith('file://')) {
    return normalizeWinPath(trimmed);
  }
  trimmed = trimmed.replace(/^file:\/\/(?:localhost)?\/([a-zA-Z])%3[aA](?=\/|$)/i, 'file:///$1:');
  try {
    return normalizeWinPath(fileURLToPath(trimmed));
  } catch {
    return '';
  }
}

function canonicalizeDarwinCase(normPath) {
  if (!IS_MAC || !normPath) return normPath;
  try {
    const fn = typeof fs.realpathSync.native === 'function' ? fs.realpathSync.native : fs.realpathSync;
    const real = normalizeWinPath(fn(normPath));
    if (real && real.toLowerCase() === normPath.toLowerCase()) {
      return real;
    }
  } catch {
    // ignore
  }
  return normPath;
}

function toPathKey(p) {
  const n = normalizeWinPath(p);
  return IS_WIN ? n.toLowerCase() : n;
}

function isExistingDirectory(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isTrivialFallbackDir(dirPath) {
  if (!dirPath) return true;
  const norm = normalizeWinPath(dirPath);
  if (!norm) return true;
  const key = toPathKey(norm);
  const homeKey = toPathKey(os.homedir());
  if (key === homeKey) return true;
  if (IS_WIN) {
    const winDir = process.env.SystemRoot || 'C:\\Windows';
    if (key === toPathKey(path.join(winDir, 'System32'))) return true;
    if (key === toPathKey(winDir)) return true;
    return false;
  }
  if (POSIX_TRIVIAL_DIRS.has(norm)) return true;
  if (IS_MAC && /\.app\/Contents(?:\/|$)/i.test(norm)) return true;
  return false;
}

function getDataDir() {
  const envData = process.env.PLUGIN_DATA?.trim();
  if (envData) return envData;
  const envRoot = process.env.PLUGIN_ROOT?.trim();
  if (envRoot) return path.join(envRoot, '.data');
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  return path.join(path.resolve(scriptDir, '..'), '.data');
}

function isInternalPluginDir(p) {
  if (!p) return false;
  const pluginRootNorm = normalizeWinPath(
    process.env.PLUGIN_ROOT?.trim() || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  );
  const dataDirNorm = normalizeWinPath(getDataDir());
  const pk = toPathKey(p);
  const sep = IS_WIN ? '\\' : '/';
  for (const base of [pluginRootNorm, dataDirNorm]) {
    if (!base) continue;
    const bk = toPathKey(base);
    const pref = bk.endsWith(sep) ? bk : `${bk}${sep}`;
    if (pk === bk || pk.startsWith(pref)) return true;
  }
  return false;
}

function readRegistry(registryFile) {
  try {
    const raw = fs.readFileSync(registryFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        version: 1,
        lastActiveWorkspace: typeof parsed.lastActiveWorkspace === 'string' ? parsed.lastActiveWorkspace : null,
        lastConversationId: typeof parsed.lastConversationId === 'string' ? parsed.lastConversationId : null,
        byConversation: parsed.byConversation && typeof parsed.byConversation === 'object' ? parsed.byConversation : {},
        recentWorkspaces: Array.isArray(parsed.recentWorkspaces) ? parsed.recentWorkspaces : [],
      };
    }
  } catch {
    // ignore missing or malformed registry
  }
  return {
    version: 1,
    lastActiveWorkspace: null,
    lastConversationId: null,
    byConversation: {},
    recentWorkspaces: [],
  };
}

function writeRegistryAtomic(registryFile, data) {
  const dir = path.dirname(registryFile);
  fs.mkdirSync(dir, { recursive: true });
  const content = JSON.stringify(data, null, 2);
  const tmpFile = `${registryFile}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tmpFile, content, 'utf8');
    fs.renameSync(tmpFile, registryFile);
  } catch {
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // ignore
    }
    fs.writeFileSync(registryFile, content, 'utf8');
  }
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        process.stdin.destroy();
        resolve(data);
      }
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', () => resolve(data));
    setTimeout(() => resolve(data), 1500).unref();
  });
}

async function main() {
  try {
    const raw = (await readStdin()).trim();
    if (!raw) return;
    const payload = JSON.parse(raw);
    if (!payload || typeof payload !== 'object') return;

    // Fast-path skip: do not touch disk on follow-up model calls within a turn
    if (
      payload.hookEventName === 'PreInvocation' &&
      typeof payload.invocationNum === 'number' &&
      payload.invocationNum > 0
    ) {
      return;
    }

    const now = Date.now();
    const convId = typeof payload.conversationId === 'string' && payload.conversationId.trim()
      ? payload.conversationId.trim()
      : null;
    const rootConvId = typeof payload.rootConversationId === 'string' && payload.rootConversationId.trim()
      ? payload.rootConversationId.trim()
      : null;
    const isSubagent = Boolean(rootConvId && convId && rootConvId !== convId);
    if (isSubagent) {
      return;
    }

    const isUserTurnStart =
      payload.hookEventName === 'PreInvocation' &&
      (payload.invocationNum === 0 || payload.invocationNum === undefined);

    const rawPaths = [];
    if (Array.isArray(payload.workspacePaths)) {
      for (const wp of payload.workspacePaths) {
        if (typeof wp === 'string' && wp.trim()) rawPaths.push(wp);
      }
    }
    const cwdNorm = typeof payload.cwd === 'string' && payload.cwd.trim()
      ? fromFileUri(payload.cwd)
      : null;

    const validWorkspaces = [];
    const seenKeys = new Set();
    for (const rp of rawPaths) {
      const decoded = fromFileUri(rp);
      if (!decoded || !isExistingDirectory(decoded)) continue;
      const norm = canonicalizeDarwinCase(decoded);
      const key = toPathKey(norm);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      validWorkspaces.push(norm);
    }

    const validCwd =
      cwdNorm &&
      isExistingDirectory(cwdNorm) &&
      !isTrivialFallbackDir(cwdNorm) &&
      !isInternalPluginDir(cwdNorm)
        ? canonicalizeDarwinCase(cwdNorm)
        : null;
    if (validWorkspaces.length === 0 && !validCwd && !(isUserTurnStart && convId)) return;

    const registryFile = path.join(getDataDir(), 'workspace_registry.json');
    const registry = readRegistry(registryFile);

    if (convId) {
      const existingConv = registry.byConversation[convId] && typeof registry.byConversation[convId] === 'object'
        ? registry.byConversation[convId]
        : null;
      const prevPromptSeq = Number(existingConv?.promptSeq) || 0;
      const prevLastPromptAt = Number(existingConv?.lastPromptAt) || 0;
      const nextPromptSeq = isUserTurnStart ? prevPromptSeq + 1 : prevPromptSeq;
      const nextLastPromptAt = isUserTurnStart ? now : prevLastPromptAt;
      const nextPaths = validWorkspaces.length > 0
        ? validWorkspaces
        : (Array.isArray(existingConv?.workspacePaths) ? existingConv.workspacePaths : []);
      const nextCwd = validCwd || (typeof existingConv?.cwd === 'string' ? existingConv.cwd : null);
      registry.byConversation[convId] = {
        workspacePaths: nextPaths,
        cwd: nextCwd,
        updatedAt: now,
        promptSeq: nextPromptSeq,
        lastPromptAt: nextLastPromptAt,
      };
      // Prune to most recent MAX_CONVERSATIONS entries
      const entries = Object.entries(registry.byConversation)
        .filter(([, v]) => v && typeof v === 'object')
        .sort((a, b) => (Number(b[1].updatedAt) || 0) - (Number(a[1].updatedAt) || 0))
        .slice(0, MAX_CONVERSATIONS);
      registry.byConversation = Object.fromEntries(entries);
      if (validWorkspaces.length > 0 || validCwd) {
        registry.lastConversationId = convId;
      }
    }

    const primary = validWorkspaces[0] ?? validCwd;
    if (primary) {
      registry.lastActiveWorkspace = primary;
    }

    const recentMap = new Map();
    for (const item of registry.recentWorkspaces) {
      if (!item || typeof item !== 'object' || typeof item.path !== 'string') continue;
      const norm = normalizeWinPath(item.path);
      if (!norm) continue;
      const key = toPathKey(norm);
      recentMap.set(key, {
        path: norm,
        pathKey: key,
        name: path.basename(norm) || norm,
        source: typeof item.source === 'string' ? item.source : 'recent',
        lastUsedAt: Number(item.lastUsedAt) || 0,
      });
    }

    const toRecord = validWorkspaces.length > 0 ? validWorkspaces : (validCwd ? [validCwd] : []);
    for (const wp of toRecord) {
      const key = toPathKey(wp);
      const existing = recentMap.get(key);
      recentMap.set(key, {
        path: wp,
        pathKey: key,
        name: path.basename(wp) || wp,
        source: existing?.source === 'manual' ? 'manual' : 'hook',
        lastUsedAt: now,
      });
    }

    registry.recentWorkspaces = [...recentMap.values()]
      .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
      .slice(0, MAX_RECENT);

    writeRegistryAtomic(registryFile, registry);
  } catch {
    // Always fail open silently so hooks never disturb agent execution
  }
}

await main();
process.stdout.write('{}\n');
