import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  copyToClipboard,
  openWithDefaultApp,
  pickFolderDialog,
  revealInExplorer,
} from './actions.mjs';
import {
  isExistingDirectory,
  listDirectory,
  normalizeWinPath,
  searchFiles,
  toPathKey,
  WorkspaceRegistry,
} from './workspace.mjs';

const APP_URI = 'ui://quick-files/app.html';
const SERVER_INFO = { name: 'quick-files', version: '1.5.6' };

function parseCliArgs(argv) {
  let pluginRoot = process.env.PLUGIN_ROOT?.trim() || '';
  let dataDir = process.env.PLUGIN_DATA?.trim() || '';
  for (const arg of argv) {
    if (arg.startsWith('--plugin-root=')) pluginRoot = arg.slice('--plugin-root='.length).trim();
    else if (arg.startsWith('--data-dir=')) dataDir = arg.slice('--data-dir='.length).trim();
  }
  if (!pluginRoot) {
    const here = path.dirname(fileURLToPath(import.meta.url));
    pluginRoot = path.resolve(here, '..', '..');
  }
  if (!dataDir) {
    dataDir = path.join(pluginRoot, '.data');
  }
  return { pluginRoot: normalizeWinPath(pluginRoot), dataDir: normalizeWinPath(dataDir) };
}

const { pluginRoot, dataDir } = parseCliArgs(process.argv.slice(2));
const registry = new WorkspaceRegistry(dataDir, pluginRoot);
let lastActiveConvId = null;
let convSwitchEpoch = 0;

let clientCapabilities = {};
let outboundIdCounter = 1;
const pendingOutbound = new Map();

function writeMessage(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

function sendResult(id, result) {
  writeMessage({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  writeMessage({ jsonrpc: '2.0', id, error: { code, message } });
}

function sendOutboundRequest(method, params, timeoutMs = 500) {
  const id = `qf-srv-${outboundIdCounter++}`;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pendingOutbound.delete(id);
      reject(new Error(`${method} timed out`));
    }, timeoutMs);
    pendingOutbound.set(id, {
      resolve: (val) => { clearTimeout(timer); resolve(val); },
      reject: (err) => { clearTimeout(timer); reject(err); },
    });
    writeMessage({ jsonrpc: '2.0', id, method, params });
  });
}

// Always query roots/list fresh (never permanently cache) so conversation switches reflect immediately
async function fetchMcpRootsIfSupported() {
  if (!clientCapabilities || !clientCapabilities.roots) return [];
  try {
    const result = await sendOutboundRequest('roots/list', {}, 500);
    return Array.isArray(result?.roots) ? result.roots : [];
  } catch {
    return [];
  }
}

let lastDiagSig = '';
let uiHtmlCache = { sig: '', html: '' };
function writeContextDiag(diag) {
  try {
    const sig = `${diag.tool}|${diag.resolvedActiveWorkspace || ''}|${diag.resolvedSource || ''}|${diag.registryUpdatedAt || 0}|${diag.convSwitchEpoch || 0}|${diag.clientHideCount || 0}|${diag.ioRootInt ? 1 : 0}|${diag.rootsCount || 0}|${diag.hasConversationId ? 1 : 0}`;
    if (sig === lastDiagSig) return;
    lastDiagSig = sig;
    const diagFile = path.join(dataDir, 'context_diag.json');
    const body = JSON.stringify({ ...diag, updatedAt: Date.now() }, null, 2);
    fsp.mkdir(dataDir, { recursive: true })
      .then(() => fsp.writeFile(diagFile, body, 'utf8'))
      .catch(() => {});
  } catch {
    // diagnostics must never break tool execution
  }
}

const CONV_ID_KEYS = [
  'antigravity.google/conversation_id',
  'antigravity.google/conversationId',
  'com.google.antigravity/conversation_id',
  'com.google.antigravity/conversationId',
  'conversation_id',
  'conversationId',
  'convId',
  'cascadeId',
  'trajectoryId',
  'sessionId',
];
const WS_ARRAY_KEYS = ['workspace_uris', 'workspaceUris', 'workspace_paths', 'workspacePaths'];
const WS_SINGLE_KEYS = ['workspace_path', 'workspacePath', 'cwd'];

function collectHintsFromObject(obj, out) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
  for (const key of CONV_ID_KEYS) {
    if (!out.conversationId && typeof obj[key] === 'string' && obj[key].trim()) {
      out.conversationId = obj[key].trim();
    }
  }
  for (const key of WS_ARRAY_KEYS) {
    if (Array.isArray(obj[key])) {
      for (const item of obj[key]) {
        if (typeof item === 'string' && item.trim()) out.extraWorkspaceUris.push(item.trim());
      }
    }
  }
  for (const key of WS_SINGLE_KEYS) {
    if (typeof obj[key] === 'string' && obj[key].trim()) {
      out.extraWorkspaceUris.push(obj[key].trim());
    }
  }
  // Inspect nested antigravity.google/* and com.google.antigravity/* metadata keys
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('com.google.antigravity/') || k.startsWith('antigravity.google/')) {
      if (typeof v === 'string' && v.trim()) {
        if (k.toLowerCase().includes('conversation') && !out.conversationId) {
          out.conversationId = v.trim();
        } else if (k.toLowerCase().includes('workspace')) {
          out.extraWorkspaceUris.push(v.trim());
        }
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        collectHintsFromObject(v, out);
      }
    }
  }
}

function extractMetaHints(params, args) {
  const out = { conversationId: null, extraWorkspaceUris: [], metaKeys: [] };
  const meta = params && typeof params._meta === 'object' && params._meta ? params._meta : {};
  out.metaKeys = Object.keys(meta);
  collectHintsFromObject(meta, out);
  collectHintsFromObject(params, out);
  collectHintsFromObject(args, out);
  // Deduplicate URIs while preserving priority order
  out.extraWorkspaceUris = [...new Set(out.extraWorkspaceUris)];
  return out;
}

const TOOL_DEFINITIONS = [
  {
    name: 'open_quick_files',
    title: '文件快选',
    description: '打开「文件快选」侧边栏面板，自动跟随当前对话工作区，支持右键 @ 添加/取消添加、用默认方式打开及打开所在位置。',
    inputSchema: {
      type: 'object',
      properties: {
        workspacePath: { type: 'string', description: '可选：指定要打开的工作区目录路径' },
      },
      additionalProperties: false,
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [{ type: 'aux_pane', title: '文件快选' }],
      },
    },
  },
  {
    name: 'qf_get_context',
    title: '获取文件快选工作区上下文',
    description: '返回当前可用工作区列表、激活工作区及来源时间戳（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        currentWorkspace: { type: 'string' },
        conversationId: { type: 'string' },
        workspaceUris: { type: 'array', items: { type: 'string' } },
        workspacePath: { type: 'string' },
        cwd: { type: 'string' },
        knownWorkspace: { type: 'string' },
        showHidden: { type: 'boolean' },
        activeSignal: { type: 'boolean' },
        hideCount: { type: 'number' },
        ioRootInt: { type: 'boolean' },
        manualPinned: { type: 'boolean' },
        knownConvId: { type: 'string' },
        knownHostWorkspace: { type: 'string' },
        knownEpoch: { type: 'number' },
      },
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_list_dir',
    title: '列出目录内容',
    description: '实时列出指定工作区目录中的文件与子目录（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        dirPath: { type: 'string' },
        showHidden: { type: 'boolean' },
      },
      required: ['workspaceRoot'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_search_files',
    title: '搜索工作区文件',
    description: '在指定工作区中安全搜索文件与文件夹（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        query: { type: 'string' },
        showHidden: { type: 'boolean' },
        maxResults: { type: 'number' },
      },
      required: ['workspaceRoot', 'query'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_reveal_in_explorer',
    title: '打开文件所在位置',
    description: '在系统文件管理器中定位并选中指定文件（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        targetPath: { type: 'string' },
      },
      required: ['workspaceRoot', 'targetPath'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_open_default',
    title: '用默认方式打开文件',
    description: '使用系统默认关联程序打开指定文件（无关联程序时弹出打开方式对话框，仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        workspaceRoot: { type: 'string' },
        targetPath: { type: 'string' },
      },
      required: ['workspaceRoot', 'targetPath'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_open_folder_picker',
    title: '选择本地文件夹',
    description: '弹出系统文件夹选择对话框（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        initialPath: { type: 'string' },
      },
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_add_workspace',
    title: '添加工作区目录',
    description: '验证并持久化记录手动添加的工作区目录（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
      },
      required: ['path'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_select_workspace',
    title: '选择工作区目录',
    description: '选择工作区；若当前旧对话尚未绑定目录，则自动将其永久绑定（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
      },
      required: ['path'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_remove_workspace',
    title: '从列表移除工作区目录',
    description: '从文件快选已记录工作区列表中移除指定目录，不删除磁盘文件（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string' },
        knownWorkspace: { type: 'string' },
        showHidden: { type: 'boolean' },
      },
      required: ['path'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  {
    name: 'qf_copy_text',
    title: '复制文本到剪贴板',
    description: '以 UTF-8 安全方式复制文本到系统剪贴板（仅 UI 调用）。',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
      },
      required: ['text'],
      additionalProperties: true,
    },
    _meta: { ui: { visibility: ['app'] } },
  },
];

function toolOk(text, structuredContent) {
  return {
    content: [{ type: 'text', text }],
    structuredContent,
  };
}

function toolErr(message) {
  return {
    isError: true,
    content: [{ type: 'text', text: String(message || '操作失败') }],
  };
}

async function resolveContextWithDiag(args, metaHints, toolName) {
  const mcpRoots = await fetchMcpRootsIfSupported();
  const explicit = args.workspacePath || args.currentWorkspace || undefined;
  const convId = args.conversationId || metaHints.conversationId || null;
  const isActiveSignal = toolName === 'open_quick_files' || Boolean(args.activeSignal);
  if (isActiveSignal && convId) {
    if (lastActiveConvId && convId !== lastActiveConvId) {
      convSwitchEpoch++;
    }
    lastActiveConvId = convId;
  }
  const ctx = await registry.resolveWorkspaces({
    explicitWorkspace: explicit,
    conversationId: convId,
    extraWorkspaceUris: metaHints.extraWorkspaceUris,
    mcpRoots,
    cwd: process.cwd(),
  });
  ctx.convSwitchEpoch = convSwitchEpoch;
  writeContextDiag({
    tool: toolName,
    clientCapabilitiesKeys: Object.keys(clientCapabilities || {}),
    rootsCount: mcpRoots.length,
    metaKeys: metaHints.metaKeys,
    argsKeys: Object.keys(args || {}),
    hasConversationId: Boolean(convId),
    hasAgentApiEnv: Boolean(process.env.ANTIGRAVITY_AGENTAPI_EXE),
    hasLsAddress: Boolean(process.env.ANTIGRAVITY_LS_ADDRESS),
    resolvedActiveWorkspace: ctx.activeWorkspace,
    resolvedSource: ctx.activeSource,
    registryUpdatedAt: ctx.registryUpdatedAt,
    convSwitchEpoch,
    clientHideCount: Number(args.hideCount) || 0,
    ioRootInt: args.ioRootInt !== false,
  });
  return ctx;
}

async function tryListRoot(dirPath, showHidden) {
  try {
    return await listDirectory(dirPath, dirPath, Boolean(showHidden));
  } catch {
    return null;
  }
}

async function attachRootListingIfNeeded(ctx, args, forceInclude = false) {
  if (!ctx?.activeWorkspace) return ctx;
  const isStableManualBrowse =
    !forceInclude &&
    Boolean(args.manualPinned) &&
    Boolean(args.knownHostWorkspace) &&
    toPathKey(ctx.activeWorkspace) === toPathKey(args.knownHostWorkspace) &&
    (!args.knownConvId || !ctx.currentConversationId || args.knownConvId === ctx.currentConversationId) &&
    (!Number.isFinite(args.knownEpoch) || args.knownEpoch === ctx.convSwitchEpoch);
  if (isStableManualBrowse) return ctx;
  const needsListing =
    forceInclude ||
    !args.knownWorkspace ||
    toPathKey(ctx.activeWorkspace) !== toPathKey(args.knownWorkspace);
  if (!needsListing) return ctx;
  try {
    ctx.rootListing = await listDirectory(
      ctx.activeWorkspace,
      ctx.activeWorkspace,
      Boolean(args.showHidden),
    );
  } catch {
    // Non-fatal: UI will fall back to explicit qf_list_dir if needed
  }
  return ctx;
}

async function handleToolCall(name, args, metaHints) {
  switch (name) {
    case 'open_quick_files': {
      const ctx = await resolveContextWithDiag(args, metaHints, name);
      await attachRootListingIfNeeded(ctx, args, true);
      const summary = ctx.activeWorkspace
        ? `已打开「文件快选」，当前工作区：${ctx.activeWorkspace}`
        : '已打开「文件快选」，请选择要浏览的工作区目录。';
      return toolOk(summary, ctx);
    }

    case 'qf_get_context': {
      const ctx = await resolveContextWithDiag(args, metaHints, name);
      await attachRootListingIfNeeded(ctx, args, false);
      return toolOk(`Active workspace: ${ctx.activeWorkspace || 'none'}`, ctx);
    }

    case 'qf_list_dir': {
      const listing = await listDirectory(
        args.workspaceRoot,
        args.dirPath || args.workspaceRoot,
        Boolean(args.showHidden),
      );
      return toolOk(`${listing.entries.length} entries`, listing);
    }

    case 'qf_search_files': {
      const result = await searchFiles(
        args.workspaceRoot,
        args.query,
        Boolean(args.showHidden),
        args.maxResults,
      );
      return toolOk(`${result.entries.length} matches`, result);
    }

    case 'qf_reveal_in_explorer': {
      const res = await revealInExplorer(args.workspaceRoot, args.targetPath);
      return toolOk(`已定位：${res.targetPath}`, res);
    }

    case 'qf_open_default':
    case 'qf_open_floating_window': {
      // Backwards-compatible alias for any cached older UI bundle
      const res = await openWithDefaultApp(args.workspaceRoot, args.targetPath);
      return toolOk(`已用默认程序打开：${res.targetPath}`, res);
    }

    case 'qf_open_folder_picker': {
      const picked = await pickFolderDialog(pluginRoot, args.initialPath || '');
      if (picked.cancelled || !picked.path) {
        return toolOk('已取消选择目录', { cancelled: true, unsupported: Boolean(picked.unsupported), path: null });
      }
      const entry = registry.addManualWorkspace(picked.path);
      const convId = args.conversationId || metaHints.conversationId || null;
      const boundConversation = convId
        ? registry.recordConversationWorkspace(convId, [entry.path], { overwrite: false })
        : false;
      const rootListing = await tryListRoot(entry.path, args.showHidden);
      return toolOk(`已添加工作区：${entry.path}`, { cancelled: false, path: entry.path, boundConversation, workspace: entry, rootListing });
    }

    case 'qf_add_workspace': {
      const entry = registry.addManualWorkspace(args.path);
      const convId = args.conversationId || metaHints.conversationId || null;
      const boundConversation = convId
        ? registry.recordConversationWorkspace(convId, [entry.path], { overwrite: false })
        : false;
      const rootListing = await tryListRoot(entry.path, args.showHidden);
      return toolOk(`已添加工作区：${entry.path}`, { ok: true, boundConversation, workspace: entry, rootListing });
    }

    case 'qf_select_workspace': {
      const normPath = normalizeWinPath(args.path);
      if (!normPath || !isExistingDirectory(normPath)) {
        throw new Error(`目录不存在或无法访问：${args.path}`);
      }
      const convId = args.conversationId || metaHints.conversationId || null;
      const boundConversation = convId
        ? registry.recordConversationWorkspace(convId, [normPath], { overwrite: false })
        : false;
      const workspace = {
        path: normPath,
        pathKey: toPathKey(normPath),
        name: normPath.split(/[\\/]/).filter(Boolean).pop() || normPath,
        source: boundConversation ? 'conversation' : 'recent',
        lastUsedAt: Date.now(),
      };
      const rootListing = await tryListRoot(normPath, args.showHidden);
      return toolOk(`已选择工作区：${normPath}`, { ok: true, boundConversation, workspace, rootListing });
    }

    case 'qf_remove_workspace': {
      const removed = registry.removeWorkspace(args.path, args.conversationId || metaHints.conversationId);
      const ctx = await resolveContextWithDiag(args, metaHints, name);
      await attachRootListingIfNeeded(ctx, args, false);
      return toolOk(`已从列表移除工作区：${removed.removedPath}`, {
        ...removed,
        ...ctx,
      });
    }

    case 'qf_copy_text': {
      await copyToClipboard(args.text);
      return toolOk('已复制到剪贴板', { ok: true });
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function handleRequest(msg) {
  const { id, method, params } = msg;

  // Response to a server-initiated request (e.g., roots/list)
  if (!method && id !== undefined && pendingOutbound.has(id)) {
    const pending = pendingOutbound.get(id);
    pendingOutbound.delete(id);
    if (msg.error) pending.reject(new Error(msg.error.message || 'RPC error'));
    else pending.resolve(msg.result);
    return;
  }

  // Notifications (no id)
  if (id === undefined || id === null) {
    return;
  }

  try {
    switch (method) {
      case 'initialize': {
        clientCapabilities = params && typeof params.capabilities === 'object' ? params.capabilities : {};
        sendResult(id, {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: {
            tools: {},
            resources: {},
          },
          serverInfo: SERVER_INFO,
        });
        return;
      }

      case 'ping': {
        sendResult(id, {});
        return;
      }

      case 'resources/list': {
        sendResult(id, {
          resources: [
            {
              uri: APP_URI,
              name: '文件快选',
              description: '增强版侧边栏文件浏览器 UI',
              mimeType: 'text/html;profile=mcp-app',
              _meta: { ui: { prefersBorder: false } },
            },
          ],
        });
        return;
      }

      case 'resources/templates/list': {
        sendResult(id, { resourceTemplates: [] });
        return;
      }

      case 'resources/read': {
        const uri = params?.uri;
        if (uri !== APP_URI) {
          sendError(id, -32002, `Resource not found: ${uri}`);
          return;
        }
        const uiPath = path.join(pluginRoot, 'dist', 'ui.html');
        const st = await fsp.stat(uiPath);
        const sig = `${st.mtimeMs}:${st.size}`;
        let html = uiHtmlCache.sig === sig ? uiHtmlCache.html : '';
        if (!html) {
          html = await fsp.readFile(uiPath, 'utf8');
          uiHtmlCache = { sig, html };
        }
        sendResult(id, {
          contents: [
            {
              uri: APP_URI,
              mimeType: 'text/html;profile=mcp-app',
              text: html,
              _meta: { ui: { prefersBorder: false } },
            },
          ],
        });
        return;
      }

      case 'tools/list': {
        sendResult(id, { tools: TOOL_DEFINITIONS });
        return;
      }

      case 'tools/call': {
        const toolName = String(params?.name || '');
        const toolArgs = params && typeof params.arguments === 'object' && params.arguments ? params.arguments : {};
        const metaHints = extractMetaHints(params, toolArgs);
        const known =
          toolName === 'qf_open_floating_window' ||
          TOOL_DEFINITIONS.some((t) => t.name === toolName);
        if (!known) {
          sendError(id, -32602, `Unknown tool: ${toolName}`);
          return;
        }
        try {
          const result = await handleToolCall(toolName, toolArgs, metaHints);
          sendResult(id, result);
        } catch (err) {
          sendResult(id, toolErr(err?.message || String(err)));
        }
        return;
      }

      default:
        sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    sendError(id, -32603, err?.message || 'Internal server error');
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
rl.on('line', (line) => {
  const text = line.trim();
  if (!text) return;
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== 'object') return;
  handleRequest(parsed).catch((err) => {
    process.stderr.write(`[quick-files] unhandled error: ${err?.message || err}\n`);
  });
});

rl.on('close', () => { process.exit(0); });
process.on('SIGINT', () => { process.exit(0); });
process.on('SIGTERM', () => { process.exit(0); });
