import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';
const MAX_CONVERSATIONS = 2000;
const MAX_RECENT = 30;
const MAX_DIR_ENTRIES = 5000;
const MAX_SEARCH_SCANNED = 15000;
const MAX_SEARCH_DEPTH = 12;
const AGENTAPI_NEG_CACHE_MS = 60_000;
const DIR_EXISTS_POS_TTL_MS = 5000;
const DIR_EXISTS_NEG_TTL_MS = 1500;
const REALPATH_TTL_MS = 5000;
const RESOLVED_CACHE_TTL_MS = 10000;
const MAX_WATCHED_DIRS = 40;
const DIR_SIG_REVALIDATE_MS = 2000;
const DIR_SIG_CACHE_MAX = 256;
export const MISSING_DIR_SIG = '__MISSING__';

const dirExistsCache = new Map(); // pathKey -> { ok: boolean, ts: number }
const realPathCache = new Map(); // pathKey -> { real: string, ts: number }
const dirSigCache = new Map(); // "${pathKey}|${showHidden ? 1 : 0}" -> { mtimeNs, ctimeNs, sig, computedAt }

function invalidatePathCaches(p) {
  if (!p) return;
  const key = toPathKey(p);
  if (!key) return;
  dirExistsCache.delete(key);
  realPathCache.delete(key);
  dirSigCache.delete(`${key}|0`);
  dirSigCache.delete(`${key}|1`);
}

function realpathCached(p) {
  const key = toPathKey(p);
  const now = Date.now();
  const cached = realPathCache.get(key);
  if (cached && now - cached.ts < REALPATH_TTL_MS) {
    return cached.real;
  }
  let real;
  if (IS_MAC && typeof fs.realpathSync.native === 'function') {
    try {
      real = fs.realpathSync.native(p);
    } catch {
      real = fs.realpathSync(p);
    }
  } else {
    real = fs.realpathSync(p);
  }
  realPathCache.set(key, { real, ts: now });
  if (realPathCache.size > 500) {
    for (const [k, v] of realPathCache) {
      if (now - v.ts >= REALPATH_TTL_MS) realPathCache.delete(k);
    }
  }
  return real;
}

export function canonicalizeDarwinCase(normPath) {
  if (!IS_MAC || !normPath) return normPath;
  try {
    const fn = typeof fs.realpathSync.native === 'function' ? fs.realpathSync.native : fs.realpathSync;
    const real = normalizeWinPath(fn(normPath));
    if (real && real.toLowerCase() === normPath.toLowerCase()) {
      return real;
    }
  } catch {
    // keep normPath as-is
  }
  return normPath;
}

const ZH_COLLATOR = new Intl.Collator('zh-CN', {
  numeric: true,
  sensitivity: 'base',
});

export const IGNORED_NAMES = new Set([
  'node_modules',
  '.git',
  '.hg',
  '.svn',
  '__pycache__',
  '.venv',
  'venv',
  '.next',
  '.nuxt',
  'dist',
  'build',
  'target',
  '.cache',
  '$recycle.bin',
  'system volume information',
]);

export function normalizePathForPlatform(input, platform = process.platform) {
  if (typeof input !== 'string') return '';
  const isWin = platform === 'win32';
  let trimmed = input.trim();
  if (!trimmed || trimmed.includes('\0')) return '';
  if (trimmed === '~') {
    trimmed = os.homedir();
  } else if (trimmed.startsWith('~/') || (isWin && trimmed.startsWith('~\\'))) {
    const pMod = isWin ? path.win32 : path.posix;
    trimmed = pMod.join(os.homedir(), trimmed.slice(2));
  }
  if (isWin) {
    if (/^[a-zA-Z]:$/.test(trimmed)) {
      trimmed = `${trimmed}\\`;
    }
    let resolved = path.win32.resolve(trimmed);
    resolved = resolved.replace(/^([a-z]):/, (_, d) => `${d.toUpperCase()}:`);
    if (/^[A-Z]:\\+$/.test(resolved)) {
      return `${resolved.slice(0, 2)}\\`;
    }
    return resolved.replace(/[\\/]+$/, '');
  }
  let resolved = path.posix.resolve(trimmed);
  if (resolved.length > 1) {
    resolved = resolved.replace(/\/+$/, '');
  }
  return resolved;
}

export function normalizeWinPath(input) {
  return normalizePathForPlatform(input, process.platform);
}

export function cleanUserPathInput(raw, platform = process.platform) {
  if (typeof raw !== 'string') return '';
  let s = raw.trim();
  if (!s || s.includes('\0')) return '';
  if (
    s.length >= 2 &&
    ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))
  ) {
    s = s.slice(1, -1).trim();
  }
  if (!s) return '';
  if (s.toLowerCase().startsWith('file://')) {
    return fromFileUri(s);
  }
  const norm = normalizePathForPlatform(s, platform);
  if (
    platform !== 'win32' &&
    platform === process.platform &&
    norm &&
    !isExistingDirectory(norm) &&
    /\\[ '"()&;$]/.test(s)
  ) {
    const unescaped = s.replace(/\\([ '"()&;$])/g, '$1');
    const normUnescaped = normalizePathForPlatform(unescaped, platform);
    if (normUnescaped && isExistingDirectory(normUnescaped)) {
      return normUnescaped;
    }
  }
  return norm;
}

export function toPathKey(p) {
  const norm = normalizeWinPath(p);
  return IS_WIN ? norm.toLowerCase() : norm;
}

export function isExistingDirectory(p) {
  try {
    return Boolean(p) && fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isExistingDirectoryCached(p) {
  if (!p) return false;
  const key = toPathKey(p);
  const now = Date.now();
  const cached = dirExistsCache.get(key);
  if (cached && now - cached.ts < (cached.ok ? DIR_EXISTS_POS_TTL_MS : DIR_EXISTS_NEG_TTL_MS)) {
    return cached.ok;
  }
  const ok = isExistingDirectory(p);
  dirExistsCache.set(key, { ok, ts: now });
  if (dirExistsCache.size > 200) {
    for (const [k, v] of dirExistsCache) {
      if (now - v.ts >= (v.ok ? DIR_EXISTS_POS_TTL_MS : DIR_EXISTS_NEG_TTL_MS)) dirExistsCache.delete(k);
    }
  }
  return ok;
}

export function isExistingPath(p) {
  try {
    return Boolean(p) && fs.existsSync(p);
  } catch {
    return false;
  }
}

function isRelativeInside(rel) {
  if (!rel) return true;
  if (path.isAbsolute(rel)) return false;
  if (rel === '..' || rel.startsWith(`..${path.sep}`) || rel.startsWith('../')) {
    return false;
  }
  return true;
}

export function isWithinRoot(target, root) {
  const normTarget = normalizeWinPath(target);
  const normRoot = normalizeWinPath(root);
  if (!normTarget || !normRoot) return false;
  const caseInsensitive = IS_WIN || IS_MAC;
  const cmp = (p) => (caseInsensitive ? p.toLowerCase() : p);
  if (cmp(normTarget) === cmp(normRoot)) {
    return true;
  }

  const relLex = path.relative(cmp(normRoot), cmp(normTarget));
  const lexInside = isRelativeInside(relLex);

  let realRoot;
  try {
    realRoot = normalizeWinPath(realpathCached(normRoot));
  } catch {
    return false;
  }

  try {
    const realTarget = normalizeWinPath(realpathCached(normTarget));
    const relReal = path.relative(cmp(realRoot), cmp(realTarget));
    return isRelativeInside(relReal);
  } catch {
    // Target may not exist yet or may be a broken symlink
    if (!lexInside) return false;
    try {
      const parentDir = path.dirname(normTarget);
      if (parentDir && parentDir !== normTarget) {
        const realParent = normalizeWinPath(realpathCached(parentDir));
        const relParent = path.relative(cmp(realRoot), cmp(realParent));
        return isRelativeInside(relParent);
      }
    } catch {
      // parent also does not exist
    }
    return lexInside;
  }
}

export function safeFileUrl(absPath) {
  const norm = normalizeWinPath(absPath);
  if (!norm) return '';
  return pathToFileURL(norm).href;
}

export function fromFileUri(uri) {
  if (typeof uri !== 'string' || !uri.trim()) return '';
  let trimmed = uri.trim();
  if (!trimmed.toLowerCase().startsWith('file://')) {
    return normalizeWinPath(trimmed);
  }
  // Fix Windows percent-encoded drive colon (e.g. file:///e%3A/... or file://localhost/e%3A/...) which throws ERR_INVALID_FILE_URL_PATH in Node
  trimmed = trimmed.replace(/^file:\/\/(?:localhost)?\/([a-zA-Z])%3[aA](?=\/|$)/i, 'file:///$1:');
  try {
    return normalizeWinPath(fileURLToPath(trimmed));
  } catch {
    return '';
  }
}

function isIgnoredName(name) {
  return IGNORED_NAMES.has(name.toLowerCase());
}

export function isHiddenName(name) {
  return name.startsWith('.') || name === 'Icon\r';
}

function toPosixRelPath(workspaceRoot, absPath) {
  const rel = path.relative(workspaceRoot, absPath);
  if (!rel) return '';
  return rel.split(path.sep).join('/');
}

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

export function isTrivialFallbackDir(dirPath, platform = process.platform) {
  if (!dirPath) return true;
  const isWin = platform === 'win32';
  const norm = normalizePathForPlatform(dirPath, platform);
  if (!norm) return true;
  const cmp = (p) => (isWin ? p.toLowerCase() : p);
  const key = cmp(norm);
  const homeNorm = normalizePathForPlatform(os.homedir(), platform);
  if (homeNorm && key === cmp(homeNorm)) return true;
  if (isWin) {
    const winDir = process.env.SystemRoot || 'C:\\Windows';
    if (key === cmp(normalizePathForPlatform(path.win32.join(winDir, 'System32'), 'win32'))) return true;
    if (key === cmp(normalizePathForPlatform(winDir, 'win32'))) return true;
    return false;
  }
  if (POSIX_TRIVIAL_DIRS.has(norm)) return true;
  if (platform === 'darwin' && /\.app\/Contents(?:\/|$)/i.test(norm)) return true;
  return false;
}

function isPathEqualOrInside(target, base) {
  if (!target || !base) return false;
  const tKey = toPathKey(target);
  const bKey = toPathKey(base);
  if (!tKey || !bKey) return false;
  if (tKey === bKey) return true;
  const sep = IS_WIN ? '\\' : '/';
  const prefix = bKey.endsWith(sep) ? bKey : `${bKey}${sep}`;
  return tKey.startsWith(prefix);
}

const agentApiCache = new Map(); // convId -> { workspacePaths: string[], ts: number }
const agentApiInflight = new Map();

function isSafeConversationId(convId) {
  if (typeof convId !== 'string') return false;
  const trimmed = convId.trim();
  if (!trimmed || trimmed.length > 128) return false;
  if (trimmed.startsWith('-') || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) {
    return false;
  }
  return /^[\w.:-]+$/.test(trimmed);
}

function findAgentApiExecutable() {
  const fromEnv = process.env.ANTIGRAVITY_AGENTAPI_EXE?.trim();
  if (fromEnv && fs.existsSync(fromEnv)) return { exe: fromEnv, useCmd: false };
  const agyBinDir = path.join(os.homedir(), '.gemini', 'antigravity', 'bin');
  if (IS_WIN) {
    const batPath = path.join(agyBinDir, 'agentapi.bat');
    if (fs.existsSync(batPath)) {
      try {
        const content = fs.readFileSync(batPath, 'utf8');
        const m = content.match(/"([^"]+?\.exe)"/i);
        if (m && m[1] && fs.existsSync(m[1])) {
          return { exe: m[1], useCmd: false };
        }
      } catch {
        // fall through
      }
      return { exe: batPath, useCmd: true };
    }
    const winCandidates = [
      process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'bin', 'language_server.exe'),
      'C:\\Program Files\\Antigravity\\resources\\bin\\language_server.exe',
    ].filter(Boolean);
    for (const cand of winCandidates) {
      if (fs.existsSync(cand)) return { exe: cand, useCmd: false };
    }
    return null;
  }
  const posixCandidates = [
    path.join(agyBinDir, 'agentapi'),
    process.platform === 'darwin' ? '/Applications/Antigravity.app/Contents/Resources/bin/language_server' : null,
    process.platform === 'darwin' ? path.join(os.homedir(), 'Applications', 'Antigravity.app', 'Contents', 'Resources', 'bin', 'language_server') : null,
  ].filter(Boolean);
  for (const cand of posixCandidates) {
    try {
      fs.accessSync(cand, fs.constants.X_OK);
      return { exe: cand, useCmd: false };
    } catch {
      // not present or not executable
    }
  }
  return null;
}

export async function resolveWorkspaceFromAgentApi(conversationId) {
  if (process.env.QF_DISABLE_AGENTAPI === '1' || !process.env.ANTIGRAVITY_LS_ADDRESS) {
    return [];
  }
  if (!isSafeConversationId(conversationId)) return [];
  const found = findAgentApiExecutable();
  if (!found) return [];
  const convId = conversationId.trim();
  const cached = agentApiCache.get(convId);
  if (cached) {
    if (cached.workspacePaths.length > 0 || Date.now() - cached.ts < AGENTAPI_NEG_CACHE_MS) {
      return cached.workspacePaths;
    }
  }
  if (agentApiInflight.has(convId)) return agentApiInflight.get(convId);

  const task = new Promise((resolve) => {
    const needsPrefix = !found.useCmd && !path.basename(found.exe).toLowerCase().startsWith('agentapi');
    const execExe = found.useCmd ? 'cmd.exe' : found.exe;
    const execArgs = found.useCmd
      ? ['/d', '/s', '/c', found.exe, 'get-conversation-metadata', convId]
      : [...(needsPrefix ? ['agentapi'] : []), 'get-conversation-metadata', convId];

    execFile(
      execExe,
      execArgs,
      { encoding: 'utf8', timeout: 2000, windowsHide: true, maxBuffer: 2 * 1024 * 1024 },
      (err, stdout) => {
        if (err || !stdout) {
          agentApiCache.set(convId, { workspacePaths: [], ts: Date.now() });
          if (agentApiCache.size > 500) {
            const oldest = agentApiCache.keys().next().value;
            agentApiCache.delete(oldest);
          }
          resolve([]);
          return;
        }
        try {
          const parsed = JSON.parse(stdout.trim());
          const meta =
            parsed?.response?.conversationMetadata?.metadata
            ?? parsed?.conversationMetadata?.metadata
            ?? parsed?.metadata
            ?? {};
          const rawUris = [];
          if (Array.isArray(meta.workspaces)) {
            for (const w of meta.workspaces) {
              if (typeof w?.workspaceFolderAbsoluteUri === 'string' && w.workspaceFolderAbsoluteUri.trim()) {
                rawUris.push(w.workspaceFolderAbsoluteUri.trim());
              }
              if (typeof w?.gitRootAbsoluteUri === 'string' && w.gitRootAbsoluteUri.trim()) {
                rawUris.push(w.gitRootAbsoluteUri.trim());
              }
            }
          }
          if (Array.isArray(meta.workspaceUris)) {
            for (const u of meta.workspaceUris) {
              if (typeof u === 'string' && u.trim()) rawUris.push(u.trim());
            }
          }
          const seen = new Set();
          const resolved = [];
          for (const u of rawUris) {
            const p = fromFileUri(u);
            if (!p || !isExistingDirectory(p) || isTrivialFallbackDir(p)) continue;
            const k = toPathKey(p);
            if (seen.has(k)) continue;
            seen.add(k);
            resolved.push(p);
          }
          agentApiCache.set(convId, { workspacePaths: resolved, ts: Date.now() });
          if (agentApiCache.size > 500) {
            const oldest = agentApiCache.keys().next().value;
            agentApiCache.delete(oldest);
          }
          resolve(resolved);
        } catch {
          agentApiCache.set(convId, { workspacePaths: [], ts: Date.now() });
          if (agentApiCache.size > 500) {
            const oldest = agentApiCache.keys().next().value;
            agentApiCache.delete(oldest);
          }
          resolve([]);
        }
      },
    );
  });

  agentApiInflight.set(convId, task);
  try {
    return await task;
  } finally {
    agentApiInflight.delete(convId);
  }
}

export class WorkspaceRegistry {
  constructor(dataDir, pluginRoot = '') {
    this.dataDir = dataDir;
    this.pluginRoot = pluginRoot ? normalizeWinPath(pluginRoot) : '';
    this.registryFile = path.join(dataDir, 'workspace_registry.json');
    this._cacheKey = null;
    this._cacheData = null;
    this._resolvedCacheKey = null;
    this._resolvedCacheVal = null;
    this._resolvedCacheTs = 0;
    this._dismissedCurrent = null;
  }

  read() {
    let fileMtimeMs = 0;
    let fileSize = 0;
    try {
      const st = fs.statSync(this.registryFile);
      fileMtimeMs = Number(st.mtimeMs) || 0;
      fileSize = Number(st.size) || 0;
      const cacheKey = `${fileMtimeMs}:${fileSize}`;
      if (this._cacheKey === cacheKey && this._cacheData) {
        return this._cacheData;
      }
      const raw = fs.readFileSync(this.registryFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const byConversation =
          parsed.byConversation && typeof parsed.byConversation === 'object'
            ? parsed.byConversation
            : {};
        const recentWorkspaces = Array.isArray(parsed.recentWorkspaces)
          ? parsed.recentWorkspaces
          : [];
        let maxTs = fileMtimeMs;
        for (const v of Object.values(byConversation)) {
          const t = Number(v?.updatedAt) || 0;
          if (t > maxTs) maxTs = t;
          const pt = Number(v?.lastPromptAt) || 0;
          if (pt > maxTs) maxTs = pt;
        }
        for (const item of recentWorkspaces) {
          const t = Number(item?.lastUsedAt) || 0;
          if (t > maxTs) maxTs = t;
        }
        const result = {
          version: 1,
          lastActiveWorkspace:
            typeof parsed.lastActiveWorkspace === 'string' ? parsed.lastActiveWorkspace : null,
          lastConversationId:
            typeof parsed.lastConversationId === 'string' ? parsed.lastConversationId : null,
          byConversation,
          recentWorkspaces,
          registryUpdatedAt: maxTs,
        };
        this._cacheKey = cacheKey;
        this._cacheData = result;
        return result;
      }
    } catch {
      // missing or unreadable
    }
    return {
      version: 1,
      lastActiveWorkspace: null,
      lastConversationId: null,
      byConversation: {},
      recentWorkspaces: [],
      registryUpdatedAt: fileMtimeMs,
    };
  }

  writeAtomic(data) {
    fs.mkdirSync(this.dataDir, { recursive: true });
    const text = JSON.stringify(data, null, 2);
    const tmp = `${this.registryFile}.${process.pid}.${Date.now()}.tmp`;
    try {
      fs.writeFileSync(tmp, text, 'utf8');
      fs.renameSync(tmp, this.registryFile);
    } catch {
      try {
        fs.unlinkSync(tmp);
      } catch {
        // ignore
      }
      fs.writeFileSync(this.registryFile, text, 'utf8');
    }
    this._cacheKey = null;
    this._cacheData = null;
    this._resolvedCacheKey = null;
    this._resolvedCacheVal = null;
    this._resolvedCacheTs = 0;
  }

  _mergeRecent(existingList, newPaths, source, now) {
    const map = new Map();
    for (const item of existingList) {
      if (!item || typeof item.path !== 'string') continue;
      const n = normalizeWinPath(item.path);
      if (!n) continue;
      const k = toPathKey(n);
      map.set(k, {
        path: n,
        pathKey: k,
        name: path.basename(n) || n,
        source: typeof item.source === 'string' ? item.source : 'recent',
        lastUsedAt: Number(item.lastUsedAt) || 0,
      });
    }
    for (const p of newPaths) {
      const n = normalizeWinPath(p);
      if (!n) continue;
      const k = toPathKey(n);
      const prev = map.get(k);
      map.set(k, {
        path: n,
        pathKey: k,
        name: path.basename(n) || n,
        source: source === 'manual' || prev?.source === 'manual' ? 'manual' : source,
        lastUsedAt: source === 'manual' ? now : Math.max(Number(prev?.lastUsedAt) || 0, now),
      });
    }
    return [...map.values()]
      .sort((a, b) => b.lastUsedAt - a.lastUsedAt)
      .slice(0, MAX_RECENT);
  }

  recordConversationWorkspace(conversationId, workspacePaths, { overwrite = false } = {}) {
    if (!isSafeConversationId(conversationId) || !Array.isArray(workspacePaths) || workspacePaths.length === 0) {
      return false;
    }
    const valid = workspacePaths
      .map(normalizeWinPath)
      .filter((p) => p && isExistingDirectory(p))
      .map(canonicalizeDarwinCase);
    if (valid.length === 0) return false;

    const now = Date.now();
    const reg = this.read();
    const existingConv = reg.byConversation[conversationId];
    const existingHasValidWs = Boolean(
      existingConv &&
      (
        (Array.isArray(existingConv.workspacePaths) &&
          existingConv.workspacePaths.some((p) => {
            const n = normalizeWinPath(p);
            return n && isExistingDirectory(n) && !isTrivialFallbackDir(n);
          })) ||
        (typeof existingConv.cwd === 'string' &&
          existingConv.cwd &&
          isExistingDirectory(normalizeWinPath(existingConv.cwd)) &&
          !isTrivialFallbackDir(normalizeWinPath(existingConv.cwd)))
      ),
    );
    if (!overwrite && existingHasValidWs) {
      return false;
    }
    const byConv = { ...reg.byConversation };
    byConv[conversationId] = {
      workspacePaths: valid,
      cwd: valid[0],
      updatedAt: now,
      promptSeq: Number(existingConv?.promptSeq) || 0,
      lastPromptAt: Number(existingConv?.lastPromptAt) || 0,
    };
    const convEntries = Object.entries(byConv)
      .filter(([, v]) => v && typeof v === 'object')
      .sort((a, b) => (Number(b[1].updatedAt) || 0) - (Number(a[1].updatedAt) || 0))
      .slice(0, MAX_CONVERSATIONS);

    this.writeAtomic({
      version: 1,
      lastActiveWorkspace: reg.lastActiveWorkspace || valid[0],
      lastConversationId: reg.lastConversationId || conversationId,
      byConversation: Object.fromEntries(convEntries),
      recentWorkspaces: this._mergeRecent(reg.recentWorkspaces, valid, 'conversation', now),
    });
    if (this._dismissedCurrent) {
      for (const p of valid) {
        invalidatePathCaches(p);
        this._dismissedCurrent.keys.delete(toPathKey(p));
      }
      if (this._dismissedCurrent.keys.size === 0) this._dismissedCurrent = null;
    } else {
      for (const p of valid) invalidatePathCaches(p);
    }
    return true;
  }

  addManualWorkspace(dirPath) {
    const cleaned = cleanUserPathInput(dirPath);
    if (!cleaned || !isExistingDirectory(cleaned)) {
      throw new Error(`Directory does not exist or cannot be accessed: ${dirPath}`);
    }
    const norm = canonicalizeDarwinCase(cleaned);
    invalidatePathCaches(norm);
    const now = Date.now();
    const key = toPathKey(norm);
    const reg = this.read();
    const convEntries = Object.entries(reg.byConversation)
      .filter(([, v]) => v && typeof v === 'object')
      .sort((a, b) => (Number(b[1].updatedAt) || 0) - (Number(a[1].updatedAt) || 0))
      .slice(0, MAX_CONVERSATIONS);

    this.writeAtomic({
      version: 1,
      lastActiveWorkspace: reg.lastActiveWorkspace || norm,
      lastConversationId: reg.lastConversationId,
      byConversation: Object.fromEntries(convEntries),
      recentWorkspaces: this._mergeRecent(reg.recentWorkspaces, [norm], 'manual', now),
    });
    if (this._dismissedCurrent) {
      this._dismissedCurrent.keys.delete(key);
      if (this._dismissedCurrent.keys.size === 0) this._dismissedCurrent = null;
    }
    return {
      path: norm,
      pathKey: key,
      name: path.basename(norm) || norm,
      source: 'manual',
      lastUsedAt: now,
    };
  }

  removeWorkspace(dirPath, activeConversationId = null) {
    const norm = normalizeWinPath(dirPath);
    if (!norm) {
      throw new Error('Target directory path is invalid');
    }
    const targetKey = toPathKey(norm);
    invalidatePathCaches(norm);
    const reg = this.read();

    const nextRecent = reg.recentWorkspaces.filter(
      (item) => item && typeof item.path === 'string' && toPathKey(item.path) !== targetKey,
    );

    let nextLastActive = reg.lastActiveWorkspace;
    if (nextLastActive && toPathKey(nextLastActive) === targetKey) {
      const firstValid = nextRecent.find((item) => item && item.path && isExistingDirectory(item.path));
      nextLastActive = firstValid ? normalizeWinPath(firstValid.path) : null;
    }

    // Preserve byConversation so revisiting an existing conversation auto-restores its workspace.
    this.writeAtomic({
      version: 1,
      lastActiveWorkspace: nextLastActive,
      lastConversationId: reg.lastConversationId,
      byConversation: reg.byConversation || {},
      recentWorkspaces: nextRecent,
    });

    const freshRegTs = this.read().registryUpdatedAt || Date.now();
    if (activeConversationId) {
      if (this._dismissedCurrent && this._dismissedCurrent.convId === activeConversationId) {
        this._dismissedCurrent.keys.add(targetKey);
        this._dismissedCurrent.regTs = freshRegTs;
      } else {
        this._dismissedCurrent = {
          convId: activeConversationId,
          keys: new Set([targetKey]),
          regTs: freshRegTs,
        };
      }
    }

    return {
      ok: true,
      removedPath: norm,
      removedKey: targetKey,
    };
  }

  async resolveWorkspaces({
    explicitWorkspace,
    conversationId,
    mcpRoots,
    cwd,
    extraWorkspaceUris,
  } = {}) {
    const reg = this.read();
    if (this._dismissedCurrent) {
      const switchedAway = Boolean(conversationId && conversationId !== this._dismissedCurrent.convId);
      const externalHookUpdate = (reg.registryUpdatedAt || 0) > this._dismissedCurrent.regTs + 1;
      if (switchedAway || externalHookUpdate) {
        this._dismissedCurrent = null;
      }
    }
    const dismissedKeys =
      this._dismissedCurrent && conversationId && this._dismissedCurrent.convId === conversationId
        ? this._dismissedCurrent.keys
        : null;
    const rootUris = Array.isArray(mcpRoots)
      ? mcpRoots.map((r) => (typeof r === 'string' ? r : r?.uri || ''))
      : [];
    const resCacheKey = JSON.stringify([
      reg.registryUpdatedAt || 0,
      explicitWorkspace || '',
      conversationId || '',
      dismissedKeys ? [...dismissedKeys].sort() : [],
      Array.isArray(extraWorkspaceUris) ? extraWorkspaceUris : [],
      rootUris,
      cwd || '',
    ]);
    const now = Date.now();
    if (
      this._resolvedCacheKey === resCacheKey &&
      this._resolvedCacheVal &&
      now - this._resolvedCacheTs < RESOLVED_CACHE_TTL_MS
    ) {
      return {
        ...this._resolvedCacheVal,
        workspaces: [...this._resolvedCacheVal.workspaces],
      };
    }

    const seen = new Map();

    const pushCandidate = (rawPath, source, lastUsedAt = 0) => {
      const norm = normalizeWinPath(rawPath);
      if (!norm || !isExistingDirectoryCached(norm)) return null;
      const key = toPathKey(norm);
      if (!seen.has(key)) {
        const entry = {
          path: norm,
          pathKey: key,
          name: path.basename(norm) || norm,
          source,
          lastUsedAt: Number(lastUsedAt) || 0,
        };
        seen.set(key, entry);
        return entry;
      }
      return seen.get(key);
    };

    let active = null;

    // 1. Explicit workspace passed by caller
    if (explicitWorkspace) {
      active = pushCandidate(explicitWorkspace, 'explicit', Date.now());
    }

    // 2. Host-provided workspace URIs / paths from _meta or query hints
    if (Array.isArray(extraWorkspaceUris)) {
      for (const uri of extraWorkspaceUris) {
        const entry = pushCandidate(fromFileUri(uri), 'host', Date.now());
        if (!active && entry) active = entry;
      }
    }

    const recentKeys = new Set(
      reg.recentWorkspaces
        .filter((item) => item && typeof item.path === 'string')
        .map((item) => toPathKey(item.path)),
    );
    let effectiveRegistryUpdatedAt = reg.registryUpdatedAt || 0;

    // 3. Exact conversationId mapping from workspace_registry.json
    const hasConvRecord = Boolean(conversationId && reg.byConversation[conversationId]);
    let matchedConv = false;
    if (hasConvRecord) {
      const rec = reg.byConversation[conversationId];
      const list = Array.isArray(rec.workspacePaths) ? rec.workspacePaths : [];
      const convCandidates = [...list, ...(rec.cwd ? [rec.cwd] : [])];
      const restoredPaths = [];
      const seenRestored = new Set();
      for (const wp of convCandidates) {
        const normWp = normalizeWinPath(wp);
        if (!normWp || !isExistingDirectoryCached(normWp)) continue;
        if (list.length === 0 && isTrivialFallbackDir(normWp)) continue;
        const wpKey = toPathKey(normWp);
        if (dismissedKeys && dismissedKeys.has(wpKey)) continue;
        matchedConv = true;
        const entry = pushCandidate(normWp, 'conversation', rec.updatedAt || 0);
        if (!active && entry) active = entry;
        if (!recentKeys.has(wpKey) && !seenRestored.has(wpKey)) {
          seenRestored.add(wpKey);
          restoredPaths.push(normWp);
        }
      }
      if (restoredPaths.length > 0) {
        const restoreTs = Date.now();
        this.writeAtomic({
          version: 1,
          lastActiveWorkspace: restoredPaths[0] || reg.lastActiveWorkspace,
          lastConversationId: conversationId,
          byConversation: reg.byConversation,
          recentWorkspaces: this._mergeRecent(reg.recentWorkspaces, restoredPaths, 'hook', restoreTs),
        });
        effectiveRegistryUpdatedAt = this.read().registryUpdatedAt || restoreTs;
      }
    }

    // 3b. Fallback: query agentapi for conversations created before plugin install (and persist result)
    let apiPaths = [];
    if (conversationId && !matchedConv) {
      apiPaths = await resolveWorkspaceFromAgentApi(conversationId);
      if (apiPaths.length > 0) {
        try {
          this.recordConversationWorkspace(conversationId, apiPaths, { overwrite: false });
        } catch {
          // non-fatal
        }
      }
      for (const wp of apiPaths) {
        const entry = pushCandidate(wp, 'conversation', Date.now());
        if (!active && entry) active = entry;
      }
    }

    // 4. Standard MCP roots/list URIs (freshly queried on each call)
    if (Array.isArray(mcpRoots)) {
      for (const r of mcpRoots) {
        const uri = typeof r === 'string' ? r : r?.uri;
        const p = fromFileUri(uri);
        if (!p) continue;
        const entry = pushCandidate(p, 'mcp-root', Date.now());
        if (!active && entry) active = entry;
      }
    }

    // 5. Last active workspace written by hook (or manual add)
    if (reg.lastActiveWorkspace) {
      const lastKey = toPathKey(reg.lastActiveWorkspace);
      const recentMatch = reg.recentWorkspaces.find(
        (item) => item && typeof item.path === 'string' && toPathKey(item.path) === lastKey,
      );
      const source = recentMatch?.source === 'manual' ? 'recent' : 'hook-active';
      const entry = pushCandidate(
        reg.lastActiveWorkspace,
        source,
        recentMatch?.lastUsedAt || reg.registryUpdatedAt || 0,
      );
      if (!active && entry) active = entry;
    }

    // 6. Other recent workspaces
    const sortedRecent = [...reg.recentWorkspaces].sort(
      (a, b) => (Number(b?.lastUsedAt) || 0) - (Number(a?.lastUsedAt) || 0),
    );
    for (const item of sortedRecent) {
      if (!item || typeof item.path !== 'string') continue;
      const entry = pushCandidate(item.path, item.source || 'recent', item.lastUsedAt || 0);
      if (!active && entry) active = entry;
    }

    // 7. Last-resort fallback to cwd ONLY when no workspace was discovered,
    //    and never expose system/home dirs or the plugin's own install/data directory.
    if (seen.size === 0) {
      const fallbackCwd = normalizeWinPath(cwd || process.cwd());
      if (
        fallbackCwd &&
        isExistingDirectoryCached(fallbackCwd) &&
        !isTrivialFallbackDir(fallbackCwd) &&
        !isPathEqualOrInside(fallbackCwd, this.pluginRoot) &&
        !isPathEqualOrInside(fallbackCwd, this.dataDir)
      ) {
        const entry = pushCandidate(fallbackCwd, 'cwd', 0);
        if (!active && entry) active = entry;
      }
    }

    const workspaces = [...seen.values()];
    const finalActive = active || workspaces[0] || null;
    const promptConvId = conversationId || reg.lastConversationId || null;
    const promptRec = promptConvId && reg.byConversation[promptConvId]
      ? reg.byConversation[promptConvId]
      : null;
    const resolved = {
      activeWorkspace: finalActive ? finalActive.path : null,
      activeSource: finalActive ? finalActive.source : null,
      currentConversationId: conversationId || null,
      conversationMapped: Boolean(conversationId && (matchedConv || apiPaths.length > 0)),
      registryUpdatedAt: effectiveRegistryUpdatedAt,
      lastConversationId: reg.lastConversationId || null,
      convPromptSeq: Number(promptRec?.promptSeq) || 0,
      convLastPromptAt: Number(promptRec?.lastPromptAt) || 0,
      workspaces,
    };
    this._resolvedCacheKey = resCacheKey;
    this._resolvedCacheVal = resolved;
    this._resolvedCacheTs = Date.now();
    return {
      ...resolved,
      workspaces: [...resolved.workspaces],
    };
  }
}

function makeEntryFromDirent(dirPrefix, relDir, dirent, isDirOverride = null) {
  const name = dirent.name;
  const absPath = dirPrefix + name;
  const relPath = relDir ? `${relDir}/${name}` : name;
  const isSymlink = dirent.isSymbolicLink();
  const isDir = isDirOverride !== null ? isDirOverride : dirent.isDirectory();
  const ext = isDir ? '' : path.extname(name).toLowerCase();
  return {
    name,
    relPath,
    absPath,
    pathKey: IS_WIN ? absPath.toLowerCase() : absPath,
    isDir,
    isSymlink,
    ext,
    isHidden: isHiddenName(name),
    isIgnored: isIgnoredName(name),
  };
}

export async function buildEntry(workspaceRoot, absPath, dirent = null) {
  const normAbs = normalizeWinPath(absPath);
  const name = path.basename(normAbs) || normAbs;
  let isDir = false;
  let size = 0;
  let mtimeMs = 0;
  let isSymlink = false;

  try {
    const lstat = await fsp.lstat(normAbs);
    isSymlink = lstat.isSymbolicLink();
    if (isSymlink) {
      try {
        const st = await fsp.stat(normAbs);
        isDir = st.isDirectory();
        size = isDir ? 0 : st.size;
        mtimeMs = st.mtimeMs;
      } catch {
        isDir = false;
        size = 0;
        mtimeMs = lstat.mtimeMs;
      }
    } else {
      isDir = lstat.isDirectory();
      size = isDir ? 0 : lstat.size;
      mtimeMs = lstat.mtimeMs;
    }
  } catch {
    if (dirent) {
      isDir = dirent.isDirectory();
    } else {
      return null;
    }
  }

  const ext = isDir ? '' : path.extname(name).toLowerCase();
  return {
    name,
    relPath: toPosixRelPath(workspaceRoot, normAbs),
    absPath: normAbs,
    pathKey: toPathKey(normAbs),
    fileUrl: safeFileUrl(normAbs),
    isDir,
    isSymlink,
    size,
    mtimeMs,
    ext,
    isHidden: isHiddenName(name),
    isIgnored: isIgnoredName(name),
  };
}

function sortEntries(entries) {
  entries.sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return ZH_COLLATOR.compare(a.name, b.name);
  });
  return entries;
}

function computeDirSigFromItems(items, totalCount, truncated) {
  const h = crypto.createHash('sha1');
  h.update(`${totalCount}:${truncated ? 1 : 0}\0`);
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    h.update(it.isDir ? 'D:' : 'F:');
    h.update(it.name);
    h.update('\0');
  }
  return `${totalCount}:${truncated ? 1 : 0}:${h.digest('base64url').slice(0, 16)}`;
}

async function computeDirectorySignature(normDir, showHidden) {
  let dirents;
  try {
    dirents = await fsp.readdir(normDir, { withFileTypes: true });
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
      invalidatePathCaches(normDir);
      return MISSING_DIR_SIG;
    }
    return null;
  }

  const dirPrefix = normDir.endsWith(path.sep) ? normDir : `${normDir}${path.sep}`;
  const items = [];
  const symlinks = [];
  for (let i = 0; i < dirents.length; i++) {
    const dirent = dirents[i];
    const name = dirent.name;
    if (!showHidden && (isHiddenName(name) || isIgnoredName(name))) {
      continue;
    }
    if (dirent.isSymbolicLink()) {
      symlinks.push(dirent);
    } else {
      items.push({ name, isDir: dirent.isDirectory() });
    }
  }

  if (symlinks.length > 0) {
    const symItems = await Promise.all(
      symlinks.map(async (dirent) => {
        const absPath = dirPrefix + dirent.name;
        let isDir = false;
        try {
          const st = await fsp.stat(absPath);
          isDir = st.isDirectory();
        } catch {
          isDir = false;
        }
        return { name: dirent.name, isDir };
      }),
    );
    for (const se of symItems) items.push(se);
  }

  sortEntries(items);
  const totalCount = items.length;
  const truncated = totalCount > MAX_DIR_ENTRIES;
  const finalItems = truncated ? items.slice(0, MAX_DIR_ENTRIES) : items;
  return computeDirSigFromItems(finalItems, totalCount, truncated);
}

async function getDirectorySignature(normDir, showHidden) {
  let st;
  try {
    st = await fsp.stat(normDir, { bigint: true });
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
      invalidatePathCaches(normDir);
      return MISSING_DIR_SIG;
    }
    return null;
  }
  if (!st.isDirectory()) {
    invalidatePathCaches(normDir);
    return MISSING_DIR_SIG;
  }

  const cacheKey = `${toPathKey(normDir)}|${showHidden ? 1 : 0}`;
  const now = Date.now();
  const cached = dirSigCache.get(cacheKey);
  if (
    cached &&
    cached.mtimeNs === st.mtimeNs &&
    cached.ctimeNs === st.ctimeNs &&
    now - cached.computedAt < DIR_SIG_REVALIDATE_MS
  ) {
    return cached.sig;
  }

  const sig = await computeDirectorySignature(normDir, showHidden);
  if (sig && sig !== MISSING_DIR_SIG) {
    dirSigCache.delete(cacheKey);
    dirSigCache.set(cacheKey, {
      mtimeNs: st.mtimeNs,
      ctimeNs: st.ctimeNs,
      sig,
      computedAt: Date.now(),
    });
    while (dirSigCache.size > DIR_SIG_CACHE_MAX) {
      const oldestKey = dirSigCache.keys().next().value;
      dirSigCache.delete(oldestKey);
    }
  }
  return sig;
}

export async function checkDirectoriesChanged(
  workspaceRoot,
  watchedDirs,
  showHidden = false,
  knownDirSigs = null,
) {
  const normRoot = normalizeWinPath(workspaceRoot);
  const hiddenFlag = Boolean(showHidden);
  if (!normRoot || !Array.isArray(watchedDirs) || watchedDirs.length === 0) {
    return { workspaceRoot: normRoot, showHidden: hiddenFlag, dirSigs: {}, changedDirs: [] };
  }

  const rootKey = toPathKey(normRoot);
  const seen = new Set();
  const targets = [];
  for (let i = 0; i < watchedDirs.length && targets.length < MAX_WATCHED_DIRS; i++) {
    const raw = watchedDirs[i];
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const normDir = normalizeWinPath(raw);
    if (!normDir || !isWithinRoot(normDir, normRoot)) continue;
    const dirKey = toPathKey(normDir);
    if (!dirKey || seen.has(dirKey)) continue;
    seen.add(dirKey);
    targets.push({ dirPath: normDir, dirKey });
  }

  const dirSigs = {};
  const changedDirs = [];
  const WATCH_CONCURRENCY = 8;
  for (let i = 0; i < targets.length; i += WATCH_CONCURRENCY) {
    const batch = targets.slice(i, i + WATCH_CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (t) => ({ ...t, sig: await getDirectorySignature(t.dirPath, hiddenFlag) })),
    );
    for (const r of results) {
      if (!r.sig) continue;
      dirSigs[r.dirKey] = r.sig;
      if (r.sig === MISSING_DIR_SIG && r.dirKey === rootKey) {
        invalidatePathCaches(normRoot);
      }
      const knownSig =
        knownDirSigs && typeof knownDirSigs === 'object' ? knownDirSigs[r.dirKey] : undefined;
      if (typeof knownSig === 'string' && knownSig !== r.sig) {
        changedDirs.push({
          dirPath: r.dirPath,
          dirKey: r.dirKey,
          sig: r.sig,
          missing: r.sig === MISSING_DIR_SIG,
        });
      }
    }
  }

  return { workspaceRoot: normRoot, showHidden: hiddenFlag, dirSigs, changedDirs };
}

export async function listDirectory(workspaceRoot, dirPath, showHidden = false) {
  const normRoot = normalizeWinPath(workspaceRoot);
  const normDir = normalizeWinPath(dirPath || workspaceRoot);
  if (!normRoot || !isExistingDirectoryCached(normRoot)) {
    throw new Error(`Workspace directory does not exist: ${workspaceRoot}`);
  }
  if (!normDir || !isWithinRoot(normDir, normRoot)) {
    throw new Error('Access denied: target path is outside the active workspace');
  }

  let dirents;
  try {
    dirents = await fsp.readdir(normDir, { withFileTypes: true });
  } catch (err) {
    if (err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
      invalidatePathCaches(normDir);
      if (toPathKey(normDir) === toPathKey(normRoot)) {
        invalidatePathCaches(normRoot);
      }
      throw new Error(`Directory does not exist or was deleted: ${normDir}`);
    }
    throw new Error(`Failed to read directory: ${err?.message || String(err)}`);
  }

  const relDir = toPosixRelPath(normRoot, normDir);
  const dirPrefix = normDir.endsWith(path.sep) ? normDir : `${normDir}${path.sep}`;
  const entries = [];
  const symlinks = [];
  for (let i = 0; i < dirents.length; i++) {
    const dirent = dirents[i];
    const name = dirent.name;
    if (!showHidden && (isHiddenName(name) || isIgnoredName(name))) {
      continue;
    }
    if (dirent.isSymbolicLink()) {
      symlinks.push(dirent);
    } else {
      entries.push(makeEntryFromDirent(dirPrefix, relDir, dirent));
    }
  }

  if (symlinks.length > 0) {
    const symEntries = await Promise.all(
      symlinks.map(async (dirent) => {
        const absPath = dirPrefix + dirent.name;
        let isDir = false;
        try {
          const st = await fsp.stat(absPath);
          isDir = st.isDirectory();
        } catch {
          isDir = false;
        }
        return makeEntryFromDirent(dirPrefix, relDir, dirent, isDir);
      }),
    );
    for (const se of symEntries) entries.push(se);
  }

  sortEntries(entries);
  const totalCount = entries.length;
  const truncated = totalCount > MAX_DIR_ENTRIES;
  const finalEntries = truncated ? entries.slice(0, MAX_DIR_ENTRIES) : entries;
  const dirSig = computeDirSigFromItems(finalEntries, totalCount, truncated);

  return {
    workspaceRoot: normRoot,
    dirPath: normDir,
    relDir,
    entries: finalEntries,
    totalCount,
    truncated,
    dirSig,
  };
}

function scoreMatch(entry, qLower, tokens) {
  const nameLower = entry.name.normalize('NFC').toLowerCase();
  const relLower = entry.relPath.normalize('NFC').toLowerCase();

  if (nameLower === qLower) return 100;
  if (nameLower.startsWith(qLower)) return 80;
  if (nameLower.includes(qLower)) return 60;
  if (relLower.includes(qLower)) return 40;

  if (tokens.length > 1) {
    const allInName = tokens.every((t) => nameLower.includes(t));
    if (allInName) return 50;
    const allInRel = tokens.every((t) => relLower.includes(t));
    if (allInRel) return 25;
  }

  if (qLower.length >= 2 && qLower.length <= 24) {
    let idx = 0;
    for (let i = 0; i < nameLower.length && idx < qLower.length; i++) {
      if (nameLower[i] === qLower[idx]) idx++;
    }
    if (idx === qLower.length) return 15;
  }

  return 0;
}

export async function searchFiles(workspaceRoot, query, showHidden = false, maxResults = 250) {
  const normRoot = normalizeWinPath(workspaceRoot);
  if (!normRoot || !isExistingDirectoryCached(normRoot)) {
    throw new Error(`Workspace directory does not exist: ${workspaceRoot}`);
  }
  const q = typeof query === 'string' ? query.trim() : '';
  if (!q) {
    const rootList = await listDirectory(normRoot, normRoot, showHidden);
    return {
      workspaceRoot: normRoot,
      query: '',
      entries: rootList.entries,
      truncated: rootList.truncated,
      scannedCount: rootList.totalCount,
    };
  }

  const limit = Math.max(1, Math.min(Number(maxResults) || 250, 500));
  const qLower = q.normalize('NFC').toLowerCase();
  const tokens = qLower.split(/\s+/).filter(Boolean);

  const visitedRealDirs = new Set();
  try {
    visitedRealDirs.add(toPathKey(realpathCached(normRoot)));
  } catch {
    visitedRealDirs.add(toPathKey(normRoot));
  }

  const queue = [{ dir: normRoot, depth: 0 }];
  let scannedCount = 0;
  let truncated = false;
  const matched = [];

  const SEARCH_CONCURRENCY = 8;
  while (queue.length > 0) {
    if (scannedCount >= MAX_SEARCH_SCANNED) {
      truncated = true;
      break;
    }
    const batch = queue.splice(0, SEARCH_CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async ({ dir, depth }) => {
        try {
          const dirents = await fsp.readdir(dir, { withFileTypes: true });
          return { dir, depth, dirents };
        } catch (err) {
          if (depth === 0 && err && (err.code === 'ENOENT' || err.code === 'ENOTDIR')) {
            invalidatePathCaches(normRoot);
          }
          return null;
        }
      }),
    );

    for (const item of batchResults) {
      if (!item) continue;
      if (scannedCount >= MAX_SEARCH_SCANNED) {
        truncated = true;
        break;
      }
      const { dir, depth, dirents } = item;

      const relDir = toPosixRelPath(normRoot, dir);
      const dirPrefix = dir.endsWith(path.sep) ? dir : `${dir}${path.sep}`;
      const symlinks = [];
      const dirEntriesBatch = [];

      for (let i = 0; i < dirents.length; i++) {
        if (scannedCount >= MAX_SEARCH_SCANNED) {
          truncated = true;
          break;
        }
        const dirent = dirents[i];
        const name = dirent.name;
        if (!showHidden && (isHiddenName(name) || isIgnoredName(name))) {
          continue;
        }
        scannedCount++;
        if (dirent.isSymbolicLink()) {
          symlinks.push(dirent);
        } else {
          dirEntriesBatch.push(makeEntryFromDirent(dirPrefix, relDir, dirent));
        }
      }

      if (symlinks.length > 0) {
        const symEntries = await Promise.all(
          symlinks.map(async (dirent) => {
            const absPath = dirPrefix + dirent.name;
            let isDir = false;
            try {
              const st = await fsp.stat(absPath);
              isDir = st.isDirectory();
            } catch {
              isDir = false;
            }
            return makeEntryFromDirent(dirPrefix, relDir, dirent, isDir);
          }),
        );
        for (const se of symEntries) dirEntriesBatch.push(se);
      }

      for (let i = 0; i < dirEntriesBatch.length; i++) {
        const entry = dirEntriesBatch[i];
        const score = scoreMatch(entry, qLower, tokens);
        if (score > 0) {
          matched.push({ entry, score });
        }

        if (entry.isDir && depth < MAX_SEARCH_DEPTH) {
          if (entry.isSymlink) {
            if (!isWithinRoot(entry.absPath, normRoot)) continue;
            let realKey;
            try {
              realKey = toPathKey(realpathCached(entry.absPath));
            } catch {
              continue;
            }
            if (visitedRealDirs.has(realKey)) continue;
            visitedRealDirs.add(realKey);
          } else {
            if (visitedRealDirs.has(entry.pathKey)) continue;
            visitedRealDirs.add(entry.pathKey);
          }
          queue.push({ dir: entry.absPath, depth: depth + 1 });
        }
      }
    }
  }

  matched.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.entry.relPath.length !== b.entry.relPath.length) {
      return a.entry.relPath.length - b.entry.relPath.length;
    }
    if (a.entry.isDir !== b.entry.isDir) return a.entry.isDir ? -1 : 1;
    return ZH_COLLATOR.compare(a.entry.name, b.entry.name);
  });

  if (matched.length > limit) {
    truncated = true;
  }

  return {
    workspaceRoot: normRoot,
    query: q,
    entries: matched.slice(0, limit).map((m) => m.entry),
    truncated,
    scannedCount,
  };
}
