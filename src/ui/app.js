(function () {
  'use strict';

  const { McpAppClient, applyDocumentTheme, applyHostStyleVariables } = window.QfMcp;

  const ICONS = {
    folder: '<svg viewBox="0 0 16 16" fill="none"><path d="M1.8 4.2A1.4 1.4 0 0 1 3.2 2.8h3.1l1.4 1.6h5.1a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" fill="#60A5FA" fill-opacity="0.28" stroke="#3B82F6" stroke-width="1.2"/></svg>',
    folderOpen: '<svg viewBox="0 0 16 16" fill="none"><path d="M1.8 4.2A1.4 1.4 0 0 1 3.2 2.8h3.1l1.4 1.6h5.1a1.4 1.4 0 0 1 1.4 1.4v.9H2.8L1.8 11.4V4.2Z" fill="#60A5FA" fill-opacity="0.32" stroke="#3B82F6" stroke-width="1.1"/><path d="M2.8 6.8h11.6l-1.2 5.4a1.2 1.2 0 0 1-1.17.95H3.1a1.2 1.2 0 0 1-1.18-1.43L2.8 6.8Z" fill="#60A5FA" fill-opacity="0.45" stroke="#3B82F6" stroke-width="1.1"/></svg>',
    word: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="1.8" width="12" height="12.4" rx="2.2" fill="#2563EB"/><path d="m4.6 5.1 1.2 5.8 2.2-4.1 2.2 4.1 1.2-5.8" stroke="#fff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ppt: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="1.8" width="12" height="12.4" rx="2.2" fill="#EA580C"/><path d="M5.7 11V5h2.7a2.1 2.1 0 0 1 0 4.2H5.7" stroke="#fff" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    excel: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="1.8" width="12" height="12.4" rx="2.2" fill="#16A34A"/><path d="m5.5 5.1 5 5.8m0-5.8-5 5.8" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>',
    csv: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2.4" width="12" height="11.2" rx="1.8" fill="#10B981" fill-opacity="0.16" stroke="#059669" stroke-width="1.2"/><path d="M2.2 6h11.6M2.2 9.6h11.6M6.4 6v7.4M10.2 6v7.4" stroke="#059669" stroke-width="1.1"/></svg>',
    tex: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="1.8" width="12" height="12.4" rx="2.2" fill="#0D9488"/><path d="M4.8 5.2h6.4M8 5.2v5.8" stroke="#fff" stroke-width="1.55" stroke-linecap="round"/></svg>',
    text: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 2h5.8l3.4 3.4v8.6a1 1 0 0 1-1 1H3.4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" fill="#94A3B8" fill-opacity="0.16" stroke="#64748B" stroke-width="1.2"/><path d="M9.2 2v3.4h3.4M5 8h6M5 10.4h4.5" stroke="#64748B" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    archive: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2.2" fill="#F59E0B" fill-opacity="0.18" stroke="#D97706" stroke-width="1.2"/><path d="M8 2.8v7.6M6.7 4.4h1.3M8 6h1.3M6.7 7.6h1.3M8 9.2h1.3" stroke="#D97706" stroke-width="1.15" stroke-linecap="round"/><rect x="6.6" y="10.4" width="2.8" height="2" rx="0.6" fill="#D97706"/></svg>',
    notebook: '<svg viewBox="0 0 16 16" fill="none"><ellipse cx="8" cy="8" rx="5.4" ry="3.4" stroke="#F97316" stroke-width="1.35"/><circle cx="12.2" cy="4.2" r="1.15" fill="#64748B"/><circle cx="3.8" cy="11.8" r="1.05" fill="#64748B"/><circle cx="4.2" cy="4.4" r="0.85" fill="#94A3B8"/></svg>',
    data: '<svg viewBox="0 0 16 16" fill="none"><ellipse cx="8" cy="4.2" rx="5" ry="2" fill="#06B6D4" fill-opacity="0.22" stroke="#0891B2" stroke-width="1.2"/><path d="M3 4.2v7.6c0 1.1 2.24 2 5 2s5-.9 5-2V4.2M3 8c0 1.1 2.24 2 5 2s5-.9 5-2" stroke="#0891B2" stroke-width="1.2"/></svg>',
    html: '<svg viewBox="0 0 16 16" fill="none"><path d="M5.2 4.4 2 8l3.2 3.6M10.8 4.4 14 8l-3.2 3.6M9 3.2 7 12.8" stroke="#EA580C" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    code: '<svg viewBox="0 0 16 16" fill="none"><path d="M5.5 4.8 2.4 8l3.1 3.2M10.5 4.8 13.6 8l-3.1 3.2" stroke="#2563EB" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    style: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.5 3.5h7l-1 9-2.5 1-2.5-1-1-9Z" stroke="#0284C7" stroke-width="1.2" stroke-linejoin="round"/><path d="M6 6.5h4M6.3 9h3.4" stroke="#0284C7" stroke-width="1.2" stroke-linecap="round"/></svg>',
    json: '<svg viewBox="0 0 16 16" fill="none"><path d="M5.4 3.4C4.2 3.4 4 4.2 4 5v1.6C4 7.4 3.5 8 2.7 8c.8 0 1.3.6 1.3 1.4V11c0 .8.2 1.6 1.4 1.6M10.6 3.4c1.2 0 1.4.8 1.4 1.6v1.6c0 .8.5 1.4 1.3 1.4-.8 0-1.3.6-1.3 1.4V11c0 .8-.2 1.6-1.4 1.6" stroke="#D97706" stroke-width="1.25" stroke-linecap="round"/></svg>',
    md: '<svg viewBox="0 0 16 16" fill="none"><rect x="1.8" y="3.4" width="12.4" height="9.2" rx="1.6" stroke="#6366F1" stroke-width="1.2"/><path d="M4.2 10V6l1.7 2 1.7-2v4M11 6v3.7M9.6 8.3 11 9.8l1.4-1.5" stroke="#6366F1" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    image: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2.8" width="12" height="10.4" rx="1.6" stroke="#059669" stroke-width="1.2"/><circle cx="5.6" cy="6.2" r="1.1" fill="#059669"/><path d="m2.6 11.4 3.2-3.1 2.3 2.1 2.5-2.6 2.8 3.6" stroke="#059669" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pdf: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 2h5.8l3.4 3.4v8.6a1 1 0 0 1-1 1H3.4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" fill="#EF4444" fill-opacity="0.14" stroke="#DC2626" stroke-width="1.2"/><path d="M9.2 2v3.4h3.4" stroke="#DC2626" stroke-width="1.1" stroke-linejoin="round"/><rect x="4" y="8.2" width="8" height="4.2" rx="1" fill="#DC2626"/><path d="M5.4 10.3h5.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></svg>',
    media: '<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.6" stroke="#9333EA" stroke-width="1.2"/><path d="m6.7 5.7 3.8 2.3-3.8 2.3V5.7Z" fill="#9333EA"/></svg>',
    py: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.4c-2.2 0-2.5.9-2.5 2.1v1.4h5v.7H4.2c-1.1 0-1.9.8-1.9 2.3 0 1.4.7 2.2 1.8 2.2h1.2V9.6c0-1.2.9-2.1 2.2-2.1h3c.9 0 1.6-.7 1.6-1.6V4.5c0-1.2-1.1-2.1-4.1-2.1Z" fill="#3B82F6" fill-opacity="0.25" stroke="#2563EB" stroke-width="1"/><path d="M8 13.6c2.2 0 2.5-.9 2.5-2.1v-1.4h-5v-.7h6.3c1.1 0 1.9-.8 1.9-2.3 0-1.4-.7-2.2-1.8-2.2h-1.2v1.5c0 1.2-.9 2.1-2.2 2.1h-3c-.9 0-1.6.7-1.6 1.6v1.4c0 1.2 1.1 2.1 4.1 2.1Z" fill="#F59E0B" fill-opacity="0.28" stroke="#D97706" stroke-width="1"/></svg>',
    file: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.6 2.2h5.7l3.1 3.1v8.5a1 1 0 0 1-1 1H3.6a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2"/><path d="M9.2 2.2v3.2h3.2" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.1"/></svg>',
    chevron: '<svg viewBox="0 0 12 12" width="11" height="11" fill="none"><path d="m4.2 2.6 3.6 3.4-3.6 3.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 12 12" fill="none"><path d="m2.4 6.2 2.3 2.3 4.9-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    minus: '<svg viewBox="0 0 12 12" fill="none"><path d="M2.8 6h6.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  };

  const ROW_HEIGHT = 29;
  const VIRTUAL_OVERSCAN = 12;
  const MAX_WS_CACHE = 12;
  const LOADING_INDICATOR_DELAY_MS = 80;
  const MAX_VISUAL_DEPTH = 10;
  const DIR_WATCH_INTERVAL_MS = 500;
  const TREE_INTERACTION_GRACE_MS = 400;
  const MAX_WATCHED_DIRS = 40;
  const IGNORED_DIR_NAMES = new Set([
    'node_modules', '.git', '.hg', '.svn', '__pycache__', '.venv', 'venv',
    '.next', '.nuxt', 'dist', 'build', 'target', '.cache',
    '$recycle.bin', 'system volume information',
  ]);

  const ICON_NODES = {};
  for (const [k, svg] of Object.entries(ICONS)) {
    const tpl = document.createElement('template');
    tpl.innerHTML = svg;
    ICON_NODES[k] = tpl.content.firstElementChild;
  }

  function cloneIcon(key) {
    const node = ICON_NODES[key] || ICON_NODES.file;
    return node.cloneNode(true);
  }

  function iconKeyForEntry(entry, isExpanded) {
    if (entry.isDir) return isExpanded ? 'folderOpen' : 'folder';
    const ext = (entry.ext || '').toLowerCase();
    if (['.doc', '.docx', '.docm', '.dotx', '.rtf', '.odt', '.wps'].includes(ext)) return 'word';
    if (['.ppt', '.pptx', '.pptm', '.potx', '.ppsx', '.odp', '.dps', '.key'].includes(ext)) return 'ppt';
    if (['.xls', '.xlsx', '.xlsm', '.xlsb', '.ods', '.et'].includes(ext)) return 'excel';
    if (ext === '.csv' || ext === '.tsv') return 'csv';
    if (ext === '.pdf') return 'pdf';
    if (['.tex', '.bib', '.cls', '.sty'].includes(ext)) return 'tex';
    if (ext === '.ipynb') return 'notebook';
    if (['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz', '.tgz'].includes(ext)) return 'archive';
    if (['.mat', '.npy', '.npz', '.h5', '.hdf5', '.parquet', '.pkl', '.pt', '.pth', '.onnx', '.db', '.sqlite', '.sqlite3'].includes(ext)) return 'data';
    if (['.txt', '.log', '.ini', '.cfg', '.conf', '.env'].includes(ext)) return 'text';
    if (ext === '.html' || ext === '.htm' || ext === '.xml' || ext === '.vue' || ext === '.svelte') return 'html';
    if (ext === '.css' || ext === '.scss' || ext === '.less' || ext === '.sass') return 'style';
    if (ext === '.json' || ext === '.jsonc' || ext === '.jsonl' || ext === '.yaml' || ext === '.yml' || ext === '.toml') return 'json';
    if (ext === '.md' || ext === '.markdown' || ext === '.mdx') return 'md';
    if (ext === '.py' || ext === '.pyw') return 'py';
    if (['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx', '.go', '.rs', '.java', '.kt', '.c', '.h', '.cpp', '.hpp', '.cs', '.php', '.rb', '.sh', '.ps1', '.sql'].includes(ext)) return 'code';
    if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.bmp', '.ico', '.avif'].includes(ext)) return 'image';
    if (['.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.m4a', '.flac'].includes(ext)) return 'media';
    return 'file';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function dirnamePosix(relPath) {
    if (!relPath) return '';
    const idx = relPath.lastIndexOf('/');
    return idx === -1 ? '' : relPath.slice(0, idx);
  }

  function isWinStylePath(p) {
    return typeof p === 'string' && (/^[a-zA-Z]:[\\/]/.test(p) || /^[a-zA-Z]:$/.test(p) || p.startsWith('\\\\'));
  }

  function toPathKeyClient(p) {
    if (typeof p !== 'string') return '';
    let trimmed = p.trim();
    if (!trimmed) return '';
    if (isWinStylePath(trimmed)) {
      trimmed = trimmed.replace(/\//g, '\\');
      if (/^[a-zA-Z]:\\*$/.test(trimmed)) return `${trimmed.slice(0, 2).toLowerCase()}\\`;
      return trimmed.replace(/\\+$/, '').toLowerCase();
    }
    if (trimmed.length > 1) trimmed = trimmed.replace(/\/+$/, '');
    return trimmed;
  }

  function getParentKey(workspaceRoot, entry) {
    if (!entry || !entry.absPath) return null;
    const isWinAbs = isWinStylePath(entry.absPath);
    const sep = isWinAbs ? '\\' : '/';
    const norm = isWinAbs ? entry.absPath.replace(/\//g, '\\').replace(/\\+$/, '') : entry.absPath.replace(/\/+$/, '');
    let wsNorm = (workspaceRoot || '').replace(isWinAbs ? /\//g : /\\/g, sep).replace(/[\\/]+$/, '');
    if (isWinAbs && /^[a-zA-Z]:$/.test(wsNorm)) wsNorm += '\\';
    const idx = norm.lastIndexOf(sep);
    if (idx <= 0) return null;
    let parent = norm.slice(0, idx);
    if (isWinAbs && /^[a-zA-Z]:$/.test(parent)) parent += '\\';
    const parentKey = toPathKeyClient(parent);
    const wsKey = toPathKeyClient(wsNorm);
    if (parentKey === wsKey) return null;
    return parentKey;
  }

  function extractStructured(result) {
    if (!result) return null;
    if (result.structuredContent && typeof result.structuredContent === 'object') {
      return result.structuredContent;
    }
    if (Array.isArray(result.content)) {
      for (const blk of result.content) {
        if (blk && blk.type === 'text' && typeof blk.text === 'string') {
          try {
            const parsed = JSON.parse(blk.text);
            if (parsed && typeof parsed === 'object') return parsed;
          } catch {
            // plain text message
          }
        }
      }
    }
    return null;
  }

  const I18N = {
    zh: {
      appTitle: '文件快选',
      opFailed: '操作失败',
      loading: '加载中...',
      selectWorkspace: '选择工作区...',
      connectingWorkspaceTitle: '正在连接工作区',
      clickSelectWorkspaceTitle: '点击选择工作区目录',
      hideHidden: '隐藏忽略项与隐藏文件',
      showHidden: '显示隐藏文件与忽略目录',
      exitMulti: '退出多选模式',
      enterMulti: '开启多选模式',
      collapseAll: '全部折叠',
      openLocalFolder: '打开本地文件夹',
      refresh: '刷新',
      searchPlaceholder: '筛选文件...',
      clearFilter: '清空筛选',
      stagedAria: '已 @ 到当前对话的文件',
      stagedClear: '清空',
      selBarAria: '多选操作栏',
      treeAria: '工作区文件列表',
      pickFolderItem: '选择本地文件夹…',
      manualPathItem: '手动输入路径…',
      manualPathPlaceholder: '例如 E:\\我的项目',
      confirm: '确定',
      parentUnselected: ({ name }) => `已取消父文件夹「${name}」的选中`,
      selectedCount: ({ count }) => `已选 ${count} 项`,
      multiMode: '多选模式',
      unselectAll: '取消全选',
      selectAll: '全选',
      cancelAt: '取消 @',
      atAdd: '@ 添加',
      cancel: '取消',
      fileInOtherWs: ({ name }) => `该文件位于工作区「${name}」，请先切换目录`,
      fileOutsideWs: '该文件不在当前工作区目录下',
      fileNotFound: '文件不存在（可能已被移动或删除）',
      fileHidden: '该文件已隐藏，请先开启「显示隐藏文件」',
      dirTruncatedLocate: '所在目录已截断，暂无法直接定位',
      stagedTitle: ({ count }) => `已 @ 到当前对话 (${count})`,
      locateTitle: ({ path }) => `定位 ${path}`,
      removeStagedTitle: '取消添加',
      searchTruncated: ({ n }) => `匹配前 ${n} 项（已截断）`,
      searchMatched: ({ n }) => `共匹配 ${n} 项`,
      dirTruncated: ({ count, total }) => `前 ${count} 项（共 ${total} 项）`,
      dirCount: ({ count }) => `${count} 项`,
      noWorkspace: '未选择工作区',
      footerSelAndStaged: ({ sel, staged }) => `已选 ${sel} · 已 @ ${staged}`,
      footerSel: ({ sel }) => `已选 ${sel}`,
      footerStaged: ({ staged }) => `已 @ ${staged}`,
      connectingWorkspace: '正在连接工作区...',
      emptyNoWsTitle: '暂未检测到当前对话的工作区目录',
      emptyNoWsSub: '如左侧会话未按项目分组，可直接选择或输入目录并自动绑定',
      emptyPickBtn: '选择本地文件夹',
      emptyManualBtn: '手动输入路径',
      loadingList: '正在读取文件列表...',
      retry: '重试',
      noMatches: '没有匹配的文件',
      emptyDir: '当前目录为空',
      readDirFailed: '读取目录失败',
      updateCtxFailed: ({ msg }) => `更新对话上下文失败：${msg}`,
      stagedOne: ({ name }) => `已 @ ${name} 到当前对话`,
      stagedMany: ({ count }) => `已 @ ${count} 项到当前对话`,
      unstagedOne: ({ name }) => `已取消 @ ${name}`,
      unstagedMany: ({ count }) => `已取消 @ ${count} 项`,
      clearedStaged: '已清空当前对话的 @ 附加项',
      syncedStaged: '已同步当前对话的 @ 列表',
      revealedOk: '已在资源管理器中定位',
      revealFailed: ({ msg }) => `打开位置失败：${msg}`,
      openingFile: ({ name }) => `正在打开 ${name}...`,
      openedFile: ({ name }) => `已用默认程序打开 ${name}`,
      openFailed: ({ msg }) => `打开失败：${msg}`,
      copied: ({ label }) => `已复制${label}`,
      copyFailed: ({ msg }) => `复制失败：${msg}`,
      fullPathsLabel: ({ count }) => `${count} 条完整路径`,
      fullPathLabel: '完整路径',
      ctxCancelAtMany: ({ count }) => `取消 @ 添加 (${count})`,
      ctxCancelAt: '取消 @ 添加',
      ctxAtAddMany: ({ count }) => `@ 添加到当前对话 (${count})`,
      ctxAtAdd: '@ 添加到当前对话',
      ctxCopyMany: ({ count }) => `复制完整路径 (${count})`,
      ctxCancelMulti: '取消多选',
      ctxOpenDefault: '用默认方式打开',
      ctxReveal: '打开文件所在位置',
      ctxCopy: '复制完整路径',
      removedWs: ({ name }) => `已从列表移除 ${name}`,
      removeWsFailed: ({ msg }) => `移除失败：${msg}`,
      unmappedHint: '当前对话未关联工作区，选择或添加目录将自动绑定',
      backToChatWs: ({ name }) => `↩ 回到当前对话工作区 (${name})`,
      boundWs: ({ name }) => `已将当前对话绑定至 ${name}`,
      bindWsFailed: ({ msg }) => `绑定失败：${msg}`,
      removeWsTitle: '从列表移除（不删除本地文件）',
      removeWsAria: '从列表移除',
      noRecordedWs: '暂无已记录工作区',
      pickerUnsupported: '当前系统暂不支持系统目录弹窗，请使用「手动输入路径…」',
      boundAndSwitched: ({ name }) => `已绑定并切换至：${name}`,
      switchedWs: ({ name }) => `已切换工作区：${name}`,
      pickerFailed: ({ msg }) => `打开目录选择器失败：${msg}`,
      boundAndAdded: ({ name }) => `已绑定并添加：${name}`,
      addedWs: ({ name }) => `已添加工作区：${name}`,
      addWsFailed: ({ msg }) => `添加失败：${msg}`,
      searching: '搜索中...',
      searchFailed: ({ msg }) => `搜索失败：${msg}`,
      refreshed: '已刷新',
      connectFailed: ({ msg }) => `连接宿主失败：${msg}`,
    },
    en: {
      appTitle: 'Quick Files',
      opFailed: 'Operation failed',
      loading: 'Loading...',
      selectWorkspace: 'Select workspace...',
      connectingWorkspaceTitle: 'Connecting to workspace',
      clickSelectWorkspaceTitle: 'Click to select a workspace',
      hideHidden: 'Hide ignored and hidden files',
      showHidden: 'Show hidden and ignored files',
      exitMulti: 'Exit multi-select',
      enterMulti: 'Enable multi-select',
      collapseAll: 'Collapse all',
      openLocalFolder: 'Open local folder',
      refresh: 'Refresh',
      searchPlaceholder: 'Filter files...',
      clearFilter: 'Clear filter',
      stagedAria: 'Files staged for @ in this chat',
      stagedClear: 'Clear',
      selBarAria: 'Multi-select actions',
      treeAria: 'Workspace files',
      pickFolderItem: 'Select local folder…',
      manualPathItem: 'Enter path manually…',
      manualPathPlaceholder: 'e.g. D:\\Projects\\MyApp',
      confirm: 'OK',
      parentUnselected: ({ name }) => `Unselected parent folder "${name}"`,
      selectedCount: ({ count }) => `${count} selected`,
      multiMode: 'Multi-select',
      unselectAll: 'None',
      selectAll: 'All',
      cancelAt: 'Unstage',
      atAdd: '@ Add',
      cancel: 'Cancel',
      fileInOtherWs: ({ name }) => `Located in "${name}". Switch workspace first.`,
      fileOutsideWs: 'File is outside the current workspace',
      fileNotFound: 'File not found (moved or deleted)',
      fileHidden: 'Hidden file — enable "Show hidden files" first',
      dirTruncatedLocate: 'Directory is truncated; cannot locate directly',
      stagedTitle: ({ count }) => `Staged for @ (${count})`,
      locateTitle: ({ path }) => `Locate ${path}`,
      removeStagedTitle: 'Remove',
      searchTruncated: ({ n }) => `Top ${n} matches (truncated)`,
      searchMatched: ({ n }) => (n === 1 ? '1 match' : `${n} matches`),
      dirTruncated: ({ count, total }) => `First ${count} of ${total} items`,
      dirCount: ({ count }) => (count === 1 ? '1 item' : `${count} items`),
      noWorkspace: 'No workspace',
      footerSelAndStaged: ({ sel, staged }) => `${sel} sel · ${staged} @`,
      footerSel: ({ sel }) => `${sel} selected`,
      footerStaged: ({ staged }) => `${staged} @`,
      connectingWorkspace: 'Connecting to workspace...',
      emptyNoWsTitle: 'No workspace detected for this chat',
      emptyNoWsSub: 'For ungrouped chats, choose or enter a folder below to bind it.',
      emptyPickBtn: 'Select Folder',
      emptyManualBtn: 'Enter Path',
      loadingList: 'Loading files...',
      retry: 'Retry',
      noMatches: 'No matching files',
      emptyDir: 'Folder is empty',
      readDirFailed: 'Failed to read directory',
      updateCtxFailed: ({ msg }) => `Failed to update context: ${msg}`,
      stagedOne: ({ name }) => `Added @${name} to chat`,
      stagedMany: ({ count }) => `Added ${count} items to chat`,
      unstagedOne: ({ name }) => `Removed @${name}`,
      unstagedMany: ({ count }) => `Removed ${count} items`,
      clearedStaged: 'Cleared @ items for this chat',
      syncedStaged: 'Synced @ items for this chat',
      revealedOk: 'Revealed in file manager',
      revealFailed: ({ msg }) => `Reveal failed: ${msg}`,
      openingFile: ({ name }) => `Opening ${name}...`,
      openedFile: ({ name }) => `Opened ${name}`,
      openFailed: ({ msg }) => `Open failed: ${msg}`,
      copied: ({ label }) => `Copied ${label}`,
      copyFailed: ({ msg }) => `Copy failed: ${msg}`,
      fullPathsLabel: ({ count }) => `${count} paths`,
      fullPathLabel: 'full path',
      ctxCancelAtMany: ({ count }) => `Cancel @ (${count})`,
      ctxCancelAt: 'Cancel @',
      ctxAtAddMany: ({ count }) => `@ Add to chat (${count})`,
      ctxAtAdd: '@ Add to chat',
      ctxCopyMany: ({ count }) => `Copy full paths (${count})`,
      ctxCancelMulti: 'Exit multi-select',
      ctxOpenDefault: 'Open with default app',
      ctxReveal: 'Show in folder',
      ctxCopy: 'Copy full path',
      removedWs: ({ name }) => `Removed ${name} from list`,
      removeWsFailed: ({ msg }) => `Remove failed: ${msg}`,
      unmappedHint: 'No workspace bound yet — picking a folder binds it to this chat.',
      backToChatWs: ({ name }) => `↩ Back to chat workspace (${name})`,
      boundWs: ({ name }) => `Bound chat to ${name}`,
      bindWsFailed: ({ msg }) => `Bind failed: ${msg}`,
      removeWsTitle: 'Remove from list (keeps local files)',
      removeWsAria: 'Remove from list',
      noRecordedWs: 'No saved workspaces',
      pickerUnsupported: 'Folder picker unsupported on this OS; use "Enter path manually…"',
      boundAndSwitched: ({ name }) => `Bound & switched to ${name}`,
      switchedWs: ({ name }) => `Switched to ${name}`,
      pickerFailed: ({ msg }) => `Folder picker failed: ${msg}`,
      boundAndAdded: ({ name }) => `Bound & added ${name}`,
      addedWs: ({ name }) => `Added workspace ${name}`,
      addWsFailed: ({ msg }) => `Add failed: ${msg}`,
      searching: 'Searching...',
      searchFailed: ({ msg }) => `Search failed: ${msg}`,
      refreshed: 'Refreshed',
      connectFailed: ({ msg }) => `Failed to connect to host: ${msg}`,
    },
  };

  function detectLang(locale) {
    const raw = String(locale || (typeof navigator !== 'undefined' ? navigator.language : '') || 'en').toLowerCase();
    return raw.startsWith('zh') ? 'zh' : 'en';
  }

  function errorFromToolResult(result, fallback) {
    if (result && Array.isArray(result.content)) {
      const msg = result.content.map((c) => c?.text || '').filter(Boolean).join('\n').trim();
      if (msg) return msg;
    }
    return fallback || t('opFailed');
  }

  const app = new McpAppClient({ name: 'Quick Files', version: '1.6.1' }, {});

  const state = {
    lang: detectLang(),
    theme: 'light',
    hostCaps: {},
    workspaceRoot: null,
    workspaces: [],
    manualPinned: false,
    lastHostWorkspaceKey: null,
    lastConvSwitchEpoch: null,
    lastRegistryConvId: null,
    paneSeenVisibleOnce: false,
    paneWasHidden: false,
    ioRootSeenTrue: false,
    ioRootIntersecting: true,
    wsMenuOpenedAt: 0,
    hideCount: 0,
    showHidden: false,
    searchQuery: '',
    searchResults: null,
    searchTruncated: false,
    // Dir tree maps (keyed by pathKey)
    dirEntries: new Map(),     // dirKey -> FileEntry[]
    dirTotals: new Map(),      // dirKey -> { totalCount, truncated }
    dirSigs: new Map(),        // dirKey -> server dirSig
    searchWatchSigs: new Map(), // dirKey -> server dirSig while in search mode
    dirLoadedAt: new Map(),    // dirKey -> timestamp ms
    openingFileAt: new Map(),  // pathKey -> timestamp ms
    dirLoading: new Set(),     // dirKey
    dirErrors: new Map(),      // dirKey -> string
    expanded: new Set(),       // dirKey
    entriesByKey: new Map(),   // pathKey -> FileEntry
    rowIndexByKey: new Map(),  // pathKey -> flatRows index
    workspaceCache: new Map(), // wsKey -> { dirEntries, dirTotals, dirSigs, expanded, updatedAt }
    // Virtual list state
    renderedRange: { start: -1, end: -1, rowsRef: null },
    viewportEl: null,
    // Selection (Map preserves full FileEntry across folder collapse!)
    selected: new Map(),       // pathKey -> FileEntry
    folderSelMap: new Map(),   // dirKey -> 'all' | 'partial'
    anchorKey: null,
    focusKey: null,
    multiSelectMode: false,
    explicitMultiSession: false,
    flatRows: [],              // [{ entry, depth, kind: 'tree'|'search' }]
    selectableCount: 0,
    // Attached context (@ pills)
    staged: new Map(),         // pathKey -> FileEntry
    stagedAtByKey: new Map(),  // pathKey -> timestamp ms when staged
    stagedByConv: new Map(),   // convId -> { staged, stagedAt } (LRU 30)
    lastPromptSeqByConv: new Map(), // convId -> last seen convPromptSeq (LRU 50)
    lastStagedSig: null,
    modelContextSeq: 0,
    locateSeq: 0,
    locateFlashKey: null,
    lastSearchDirJump: null,
    // Menu state
    menuTargetKeys: [],
    // Sequence guards
    bootstrapping: true,
    workspaceSeq: 0,
    wsMutateSeq: 0,
    searchSeq: 0,
    dirSeq: new Map(),
    gotInitialResult: false,
    rootLoadedOnce: false,
    rootError: null,
    loadingRoot: false,
    lastRegistryUpdatedAt: 0,
    syncInFlight: false,
    inFlightActiveSignal: false,
    lastSyncCompletedAt: 0,
    lastFullRefreshAt: 0,
    lastDirWatchAt: 0,
    lastImmediateSyncAt: 0,
    pendingSyncQueued: false,
    pendingRefreshFiles: false,
    pendingActiveSignal: false,
    pendingCheckDirs: false,
    treePointerDown: false,
    treeFreezeUntil: 0,
    pendingQuietDirUpdates: new Map(), // dirKey -> payload
    pendingQuietSearchUpdate: null,
    currentConversationId: null,
    conversationMapped: true,
  };

  const dom = {
    wsTrigger: document.getElementById('wsTrigger'),
    wsName: document.getElementById('wsName'),
    wsMenu: document.getElementById('wsMenu'),
    wsMenuList: document.getElementById('wsMenuList'),
    wsPickBtn: document.getElementById('wsPickBtn'),
    wsManualToggle: document.getElementById('wsManualToggle'),
    wsAddBox: document.getElementById('wsAddBox'),
    wsAddInput: document.getElementById('wsAddInput'),
    wsAddConfirm: document.getElementById('wsAddConfirm'),
    btnMultiSelect: document.getElementById('btnMultiSelect'),
    btnCollapseAll: document.getElementById('btnCollapseAll'),
    btnRefresh: document.getElementById('btnRefresh'),
    btnHidden: document.getElementById('btnHidden'),
    btnOpenFolder: document.getElementById('btnOpenFolder'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    stagedTray: document.getElementById('stagedTray'),
    stagedTitle: document.getElementById('stagedTitle'),
    stagedPills: document.getElementById('stagedPills'),
    stagedClearBtn: document.getElementById('stagedClearBtn'),
    selectionBar: document.getElementById('selectionBar'),
    selBarCount: document.getElementById('selBarCount'),
    selAllBtn: document.getElementById('selAllBtn'),
    selAtBtn: document.getElementById('selAtBtn'),
    selCancelBtn: document.getElementById('selCancelBtn'),
    tree: document.getElementById('tree'),
    footerLeft: document.getElementById('footerLeft'),
    footerRight: document.getElementById('footerRight'),
    ctxMenu: document.getElementById('ctxMenu'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(msg, duration = 1800) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), duration);
  }

  let locateFlashTimer = null;
  function clearLocateFlash() {
    clearTimeout(locateFlashTimer);
    locateFlashTimer = null;
    state.locateFlashKey = null;
    if (dom.tree) {
      const prevEls = dom.tree.querySelectorAll('.tree-row.locate-flash');
      for (const el of prevEls) el.classList.remove('locate-flash');
    }
  }

  function triggerLocateFlash(key) {
    clearLocateFlash();
    state.locateFlashKey = key;
    const rowEl = state.viewportEl?.querySelector(`.tree-row[data-key="${CSS.escape(key)}"]`);
    if (rowEl) {
      void rowEl.offsetWidth;
      rowEl.classList.add('locate-flash');
    }
    locateFlashTimer = setTimeout(() => {
      if (state.locateFlashKey === key) {
        clearLocateFlash();
      }
    }, 950);
  }

  function t(key, vars) {
    const dict = I18N[state.lang] || I18N.en;
    const entry = dict[key] ?? I18N.en[key] ?? key;
    return typeof entry === 'function' ? entry(vars || {}) : entry;
  }

  function applyStaticLocale() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('appTitle');
    dom.btnCollapseAll.title = t('collapseAll');
    dom.btnOpenFolder.title = t('openLocalFolder');
    dom.btnRefresh.title = t('refresh');
    dom.searchInput.placeholder = t('searchPlaceholder');
    dom.searchClear.title = t('clearFilter');
    dom.stagedTray.setAttribute('aria-label', t('stagedAria'));
    dom.stagedClearBtn.textContent = t('stagedClear');
    dom.selectionBar.setAttribute('aria-label', t('selBarAria'));
    dom.selCancelBtn.textContent = t('cancel');
    dom.tree.setAttribute('aria-label', t('treeAria'));
    const pickLbl = dom.wsPickBtn.querySelector('.ctx-item-label');
    if (pickLbl) pickLbl.textContent = t('pickFolderItem');
    const manLbl = dom.wsManualToggle.querySelector('.ctx-item-label');
    if (manLbl) manLbl.textContent = t('manualPathItem');
    dom.wsAddInput.placeholder = t('manualPathPlaceholder');
    dom.wsAddConfirm.textContent = t('confirm');
  }

  function applyContext(ctx) {
    if (!ctx) return;
    if (ctx.theme === 'dark' || ctx.theme === 'light') {
      state.theme = ctx.theme;
      applyDocumentTheme(ctx.theme);
    }
    if (ctx.styles && ctx.styles.variables) {
      applyHostStyleVariables(ctx.styles.variables);
    }
    if (typeof ctx.locale === 'string' && ctx.locale.trim()) {
      const nextLang = detectLang(ctx.locale);
      if (nextLang !== state.lang) {
        state.lang = nextLang;
        applyStaticLocale();
        renderHeader();
        renderStagedTray();
        renderSelectionBar();
        renderTree();
        renderFooter();
        if (dom.wsMenu.classList.contains('open')) renderWsMenu();
      }
    }
  }

  async function callTool(name, args = {}) {
    const res = await app.callServerTool({ name, arguments: args });
    if (res && res.isError) {
      throw new Error(errorFromToolResult(res, `${name} failed`));
    }
    return extractStructured(res) || {};
  }

  function entriesSignature(entries, totalCount = entries.length, truncated = false) {
    let out = `${totalCount}:${truncated ? 1 : 0}:`;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      out += `${e.pathKey}${e.isDir ? 'D' : 'F'}|`;
    }
    return out;
  }

  function saveWorkspaceSnapshot(wsPath) {
    if (!wsPath) return;
    const wsKey = toPathKeyClient(wsPath);
    if (!state.dirEntries.has(wsKey)) return;
    state.workspaceCache.delete(wsKey);
    state.workspaceCache.set(wsKey, {
      dirEntries: new Map(state.dirEntries),
      dirTotals: new Map(state.dirTotals),
      dirSigs: new Map(state.dirSigs),
      expanded: new Set(state.expanded),
      updatedAt: Date.now(),
    });
    while (state.workspaceCache.size > MAX_WS_CACHE) {
      const oldestKey = state.workspaceCache.keys().next().value;
      state.workspaceCache.delete(oldestKey);
    }
  }

  function appendHighlightedText(container, text, query) {
    const raw = String(text ?? '');
    const q = String(query ?? '').trim();
    if (!q) {
      container.textContent = raw;
      return;
    }
    const qLower = q.toLowerCase();
    const rawLower = raw.toLowerCase();
    let pos = 0;
    while (pos < raw.length) {
      const idx = rawLower.indexOf(qLower, pos);
      if (idx === -1) {
        container.appendChild(document.createTextNode(raw.slice(pos)));
        break;
      }
      if (idx > pos) {
        container.appendChild(document.createTextNode(raw.slice(pos, idx)));
      }
      const mark = document.createElement('mark');
      mark.className = 'match-hl';
      mark.textContent = raw.slice(idx, idx + q.length);
      container.appendChild(mark);
      pos = idx + q.length;
    }
  }

  function renderHeader() {
    if (!state.workspaceRoot) {
      dom.wsName.textContent = state.bootstrapping ? t('loading') : t('selectWorkspace');
      dom.wsTrigger.title = state.bootstrapping ? t('connectingWorkspaceTitle') : t('clickSelectWorkspaceTitle');
    } else {
      const wsKey = toPathKeyClient(state.workspaceRoot);
      const ws = state.workspaces.find((w) => w.path && toPathKeyClient(w.path) === wsKey);
      const label = ws ? ws.name : (state.workspaceRoot.split(/[\\/]/).filter(Boolean).pop() || state.workspaceRoot);
      dom.wsName.textContent = label;
      dom.wsTrigger.title = state.workspaceRoot;
    }
    dom.btnHidden.classList.toggle('active', state.showHidden);
    dom.btnHidden.title = state.showHidden ? t('hideHidden') : t('showHidden');
    dom.btnMultiSelect.classList.toggle('active', state.multiSelectMode);
    dom.btnMultiSelect.title = state.multiSelectMode ? t('exitMulti') : t('enterMulti');
  }

  function getVisibleSelectableRows() {
    return state.flatRows.filter((r) => r.entry);
  }

  function getAllSelectableLeafRows() {
    return state.flatRows.filter(
      (r) =>
        r.entry &&
        !(
          r.kind === 'tree' &&
          r.entry.isDir &&
          state.expanded.has(r.entry.pathKey) &&
          (state.dirEntries.get(r.entry.pathKey)?.length > 0)
        ),
    );
  }

  function pathPrefixForDir(dirKey) {
    if (!dirKey) return '';
    const isWin = isWinStylePath(dirKey) || dirKey.includes('\\');
    const sep = isWin ? '\\' : '/';
    return dirKey.endsWith(sep) ? dirKey : `${dirKey}${sep}`;
  }

  function isDescendantKey(childKey, dirKey) {
    const prefix = pathPrefixForDir(dirKey);
    return Boolean(prefix && childKey && childKey.length > prefix.length && childKey.startsWith(prefix));
  }

  function getParentKeyFromString(pathKey, wsKey) {
    if (!pathKey) return null;
    const isWin = isWinStylePath(pathKey);
    const sep = isWin ? '\\' : '/';
    const norm = pathKey.length > 1 ? pathKey.replace(/[\\/]+$/, '') : pathKey;
    const idx = norm.lastIndexOf(sep);
    if (idx <= 0) return null;
    let parent = norm.slice(0, idx);
    if (isWin && /^[a-z]:$/i.test(parent)) parent += '\\';
    if (wsKey) {
      const wsNorm = isWin && /^[a-z]:$/i.test(wsKey) ? `${wsKey}\\` : wsKey;
      if (parent === wsNorm) return null;
    }
    return parent;
  }

  function findSelectedAncestor(pathKey) {
    if (state.selected.size === 0) return null;
    const wsKey = state.workspaceRoot ? toPathKeyClient(state.workspaceRoot) : null;
    let cur = pathKey;
    while (true) {
      const parent = getParentKeyFromString(cur, wsKey);
      if (!parent) return null;
      if (state.selected.has(parent)) return parent;
      cur = parent;
    }
  }

  function hasSelectedAncestor(pathKey) {
    return findSelectedAncestor(pathKey) !== null;
  }

  function isEffectivelySelected(entry) {
    if (!entry || state.selected.size === 0) return false;
    return state.selected.has(entry.pathKey) || hasSelectedAncestor(entry.pathKey);
  }

  function hasDescendantSelected(dirKey) {
    for (const k of state.selected.keys()) {
      if (isDescendantKey(k, dirKey)) return true;
    }
    return false;
  }

  function computeFolderSelectionMap() {
    const result = new Map();
    if (state.selected.size === 0) return result;
    const wsKey = state.workspaceRoot ? toPathKeyClient(state.workspaceRoot) : null;
    const descCount = new Map();
    for (const k of state.selected.keys()) {
      let cur = k;
      while (true) {
        const parent = getParentKeyFromString(cur, wsKey);
        if (!parent) break;
        descCount.set(parent, (descCount.get(parent) || 0) + 1);
        cur = parent;
      }
    }
    const memo = new Map();
    const getState = (dirKey) => {
      if (memo.has(dirKey)) return memo.get(dirKey);
      if (state.selected.has(dirKey) || hasSelectedAncestor(dirKey)) {
        memo.set(dirKey, 'all');
        return 'all';
      }
      if ((descCount.get(dirKey) || 0) === 0) {
        memo.set(dirKey, 'none');
        return 'none';
      }
      const children = state.dirEntries.get(dirKey);
      const meta = state.dirTotals.get(dirKey);
      if (Array.isArray(children) && children.length > 0 && !meta?.truncated) {
        let allSelected = true;
        for (let i = 0; i < children.length; i++) {
          const c = children[i];
          const ok = c.isDir ? getState(c.pathKey) === 'all' : state.selected.has(c.pathKey);
          if (!ok) {
            allSelected = false;
            break;
          }
        }
        const st = allSelected ? 'all' : 'partial';
        memo.set(dirKey, st);
        return st;
      }
      memo.set(dirKey, 'partial');
      return 'partial';
    };

    for (const [k, entry] of state.selected.entries()) {
      if (entry && entry.isDir) {
        result.set(k, 'all');
      }
    }
    for (const dirKey of descCount.keys()) {
      const st = getState(dirKey);
      if (st !== 'none') result.set(dirKey, st);
    }
    return result;
  }

  function getFolderSelectionState(dirKey) {
    if (state.selected.size === 0) return 'none';
    if (state.folderSelMap.has(dirKey)) return state.folderSelMap.get(dirKey);
    if (hasSelectedAncestor(dirKey)) return 'all';
    return 'none';
  }

  function removeFolderAndDescendants(dirKey) {
    state.selected.delete(dirKey);
    for (const k of [...state.selected.keys()]) {
      if (isDescendantKey(k, dirKey)) state.selected.delete(k);
    }
    if (state.selected.size === 0) state.explicitMultiSession = false;
  }

  function selectAllLoadedUnder(dirKey) {
    state.selected.delete(dirKey);
    const children = state.dirEntries.get(dirKey);
    if (!Array.isArray(children)) return;
    for (let i = 0; i < children.length; i++) {
      const c = children[i];
      const cChildren = c.isDir ? state.dirEntries.get(c.pathKey) : null;
      const cLoadedNonEmpty =
        Array.isArray(cChildren) &&
        cChildren.length > 0 &&
        !state.dirTotals.get(c.pathKey)?.truncated;
      if (cLoadedNonEmpty && (state.expanded.has(c.pathKey) || hasDescendantSelected(c.pathKey))) {
        selectAllLoadedUnder(c.pathKey);
      } else {
        removeFolderAndDescendants(c.pathKey);
        state.selected.set(c.pathKey, c);
      }
    }
  }

  function materializeAncestorExcluding(targetKey) {
    const ancKey = findSelectedAncestor(targetKey);
    if (!ancKey) return;
    const ancEntry = state.selected.get(ancKey);
    const wsKey = state.workspaceRoot ? toPathKeyClient(state.workspaceRoot) : null;
    const chain = [];
    let cur = getParentKeyFromString(targetKey, wsKey);
    while (cur) {
      chain.push(cur);
      if (cur === ancKey) break;
      cur = getParentKeyFromString(cur, wsKey);
    }
    const canMaterialize =
      chain.length > 0 &&
      chain[chain.length - 1] === ancKey &&
      chain.every((dk) => Array.isArray(state.dirEntries.get(dk)) && !state.dirTotals.get(dk)?.truncated);

    state.selected.delete(ancKey);
    if (!canMaterialize) {
      if (state.anchorKey === ancKey) {
        const remaining = [...state.selected.keys()];
        state.anchorKey = remaining.length > 0 ? remaining[remaining.length - 1] : null;
      }
      if (ancEntry?.name) {
        showToast(t('parentUnselected', { name: ancEntry.name }), 2000);
      }
      return;
    }

    const expandExcluding = (curDirKey) => {
      const children = state.dirEntries.get(curDirKey);
      if (!Array.isArray(children)) return;
      for (let i = 0; i < children.length; i++) {
        const c = children[i];
        if (c.pathKey === targetKey) continue;
        if (c.isDir && isDescendantKey(targetKey, c.pathKey)) {
          expandExcluding(c.pathKey);
        } else if (
          c.isDir &&
          state.expanded.has(c.pathKey) &&
          Array.isArray(state.dirEntries.get(c.pathKey)) &&
          state.dirEntries.get(c.pathKey).length > 0 &&
          !state.dirTotals.get(c.pathKey)?.truncated
        ) {
          selectAllLoadedUnder(c.pathKey);
        } else {
          state.selected.set(c.pathKey, c);
        }
      }
    };
    expandExcluding(ancKey);
  }

  function pruneDeletedFromSelection(dirKey, freshEntries) {
    if (state.selected.size === 0) return;
    const prefix = pathPrefixForDir(dirKey);
    const isWin = isWinStylePath(dirKey) || dirKey.includes('\\');
    const normName = (n) => (isWin ? n.toLowerCase() : n);
    const freshNames = new Set(freshEntries.map((e) => normName(e.name)));
    const sep = isWin ? '\\' : '/';
    for (const k of [...state.selected.keys()]) {
      if (!isDescendantKey(k, dirKey)) continue;
      const rest = k.slice(prefix.length);
      const sepIdx = rest.indexOf(sep);
      const directChild = normName(sepIdx === -1 ? rest : rest.slice(0, sepIdx));
      if (!freshNames.has(directChild)) {
        state.selected.delete(k);
        if (state.anchorKey === k) state.anchorKey = null;
        if (state.focusKey === k) state.focusKey = null;
      }
    }
    if (state.selected.size === 0) state.explicitMultiSession = false;
  }

  function pruneDeletedSubdirs(dirKey, freshEntries) {
    const prefix = pathPrefixForDir(dirKey);
    const isWin = isWinStylePath(dirKey) || dirKey.includes('\\');
    const normName = (n) => (isWin ? n.toLowerCase() : n);
    const freshDirNames = new Set(freshEntries.filter((e) => e.isDir).map((e) => normName(e.name)));
    const sep = isWin ? '\\' : '/';
    const isStaleChild = (k) => {
      if (!isDescendantKey(k, dirKey)) return false;
      const rest = k.slice(prefix.length);
      const sepIdx = rest.indexOf(sep);
      const directChild = normName(sepIdx === -1 ? rest : rest.slice(0, sepIdx));
      return !freshDirNames.has(directChild);
    };
    for (const k of [...state.expanded]) {
      if (isStaleChild(k)) state.expanded.delete(k);
    }
    for (const k of [...state.dirEntries.keys()]) {
      if (isStaleChild(k)) state.dirEntries.delete(k);
    }
    for (const k of [...state.dirTotals.keys()]) {
      if (isStaleChild(k)) state.dirTotals.delete(k);
    }
    for (const k of [...state.dirErrors.keys()]) {
      if (isStaleChild(k)) state.dirErrors.delete(k);
    }
    for (const k of [...state.dirSigs.keys()]) {
      if (isStaleChild(k)) state.dirSigs.delete(k);
    }
    for (const k of [...state.dirLoadedAt.keys()]) {
      if (isStaleChild(k)) state.dirLoadedAt.delete(k);
    }
    for (const k of [...state.pendingQuietDirUpdates.keys()]) {
      if (isStaleChild(k)) state.pendingQuietDirUpdates.delete(k);
    }
  }

  function getSelectedEntriesInOrder() {
    const seen = new Set();
    const out = [];
    for (let i = 0; i < state.flatRows.length; i++) {
      const entry = state.flatRows[i].entry;
      if (entry && state.selected.has(entry.pathKey) && !seen.has(entry.pathKey)) {
        seen.add(entry.pathKey);
        out.push(entry);
      }
    }
    const hidden = [];
    for (const [k, entry] of state.selected.entries()) {
      if (!seen.has(k)) hidden.push(entry);
    }
    hidden.sort((a, b) => String(a.relPath || a.absPath).localeCompare(String(b.relPath || b.absPath), 'zh-CN'));
    return out.concat(hidden);
  }

  function isMultiVisualActive() {
    return (
      state.multiSelectMode ||
      state.selected.size >= 2 ||
      (state.explicitMultiSession && state.selected.size >= 1)
    );
  }

  function pruneHiddenSingleSelectionIfNormal() {
    if (isMultiVisualActive() || state.selected.size === 0) return;
    buildFlatRows();
    let changed = false;
    for (const k of [...state.selected.keys()]) {
      if (!state.entriesByKey.has(k)) {
        state.selected.delete(k);
        if (state.anchorKey === k) state.anchorKey = null;
        if (state.focusKey === k) state.focusKey = null;
        changed = true;
      }
    }
    if (changed) state.explicitMultiSession = false;
  }

  function isAllVisibleLeafsSelected() {
    let leafCount = 0;
    for (let i = 0; i < state.flatRows.length; i++) {
      const r = state.flatRows[i];
      if (!r.entry) continue;
      if (
        r.kind === 'tree' &&
        r.entry.isDir &&
        state.expanded.has(r.entry.pathKey) &&
        (state.dirEntries.get(r.entry.pathKey)?.length > 0)
      ) {
        continue;
      }
      leafCount++;
      const selected = r.entry.isDir
        ? getFolderSelectionState(r.entry.pathKey) === 'all'
        : (state.selected.has(r.entry.pathKey) || hasSelectedAncestor(r.entry.pathKey));
      if (!selected) return false;
    }
    return leafCount > 0;
  }

  function renderSelectionBar() {
    const active = isMultiVisualActive();
    dom.selectionBar.classList.toggle('visible', active);
    if (!active) return;
    const selCount = state.selected.size;
    dom.selBarCount.textContent = selCount > 0 ? t('selectedCount', { count: selCount }) : t('multiMode');
    dom.selAllBtn.textContent = isAllVisibleLeafsSelected() ? t('unselectAll') : t('selectAll');
    let allSelectedStaged = selCount > 0;
    if (allSelectedStaged) {
      for (const k of state.selected.keys()) {
        if (!state.staged.has(k)) {
          allSelectedStaged = false;
          break;
        }
      }
    }
    dom.selAtBtn.disabled = selCount === 0;
    if (selCount > 0 && allSelectedStaged) {
      dom.selAtBtn.textContent = t('cancelAt');
      dom.selAtBtn.className = 'sel-bar-btn danger';
    } else {
      dom.selAtBtn.textContent = t('atAdd');
      dom.selAtBtn.className = 'sel-bar-btn primary';
    }
  }

  async function locateEntryInTree(entry, { forceTree = false, expandTargetDir = false } = {}) {
    if (!entry || !entry.absPath || !state.workspaceRoot) return;
    const myLocateSeq = ++state.locateSeq;
    const wsSeq = state.workspaceSeq;
    clearLocateFlash();

    const isWinAbs = isWinStylePath(entry.absPath);
    const sep = isWinAbs ? '\\' : '/';
    const normEntry = entry.absPath.replace(isWinAbs ? /\//g : /\\/g, sep).replace(/[\\/]+$/, '');
    const entryKey = toPathKeyClient(normEntry);
    let wsNorm = state.workspaceRoot.replace(isWinAbs ? /\//g : /\\/g, sep).replace(/[\\/]+$/, '');
    if (isWinAbs && /^[a-zA-Z]:$/.test(wsNorm)) wsNorm += '\\';
    const wsLower = toPathKeyClient(wsNorm);

    if (entryKey !== wsLower && !isDescendantKey(entryKey, wsLower)) {
      const ownerWs = state.workspaces.find((w) => {
        if (!w || !w.path) return false;
        let wNorm = w.path.replace(isWinAbs ? /\//g : /\\/g, sep).replace(/[\\/]+$/, '');
        if (isWinAbs && /^[a-zA-Z]:$/.test(wNorm)) wNorm += '\\';
        const wKey = toPathKeyClient(wNorm);
        return entryKey === wKey || isDescendantKey(entryKey, wKey);
      });
      showToast(
        ownerWs
          ? t('fileInOtherWs', { name: ownerWs.name })
          : t('fileOutsideWs'),
        2400,
      );
      return;
    }

    const inSearch = Boolean(state.searchQuery.trim());
    const alreadyInFlat = state.flatRows.some((r) => r.entry && r.entry.pathKey === entry.pathKey);
    if (inSearch && alreadyInFlat && !forceTree) {
      const keepMulti = isMultiVisualActive();
      clearLocateFlash();
      if (keepMulti) {
        state.focusKey = entry.pathKey;
        syncRowStates();
      } else {
        selectOnly(entry);
      }
      scrollKeyIntoView(entry.pathKey, { center: true });
      dom.tree.focus({ preventScroll: true });
      triggerLocateFlash(entry.pathKey);
      return;
    }

    if (inSearch) {
      clearTimeout(searchDebounce);
      state.searchSeq++;
      dom.searchInput.value = '';
      state.searchQuery = '';
      state.searchResults = null;
      state.searchTruncated = false;
      dom.searchClear.classList.remove('visible');
    }

    const ancestors = [];
    let cur = normEntry;
    while (true) {
      const idx = cur.lastIndexOf(sep);
      if (idx <= 0) break;
      let parent = cur.slice(0, idx);
      if (isWinAbs && /^[a-zA-Z]:$/.test(parent)) parent += '\\';
      const parentKey = toPathKeyClient(parent);
      if (parentKey === wsLower) break;
      if (!isDescendantKey(parentKey, wsLower)) break;
      ancestors.push({ path: parent, key: parentKey });
      cur = parent;
    }
    ancestors.reverse();

    const dirsToLoad = [state.workspaceRoot, ...ancestors.map((a) => a.path)];
    if (expandTargetDir && entry.isDir) {
      dirsToLoad.push(entry.absPath);
    }
    const now = Date.now();
    const toFetch = expandTargetDir
      ? dirsToLoad.filter((d) => {
        const dk = toPathKeyClient(d);
        return !state.dirEntries.has(dk) || now - (state.dirLoadedAt.get(dk) || 0) >= 1500;
      })
      : dirsToLoad;
    let targetNotFound = false;
    if (toFetch.length > 0) {
      const results = await Promise.all(
        toFetch.map((d) => loadDir(d, { quiet: true, wsSeq, skipRender: true })),
      );
      if (myLocateSeq !== state.locateSeq || wsSeq !== state.workspaceSeq) return;
      if (expandTargetDir && entry.isDir) {
        const targetIdx = toFetch.findIndex((d) => toPathKeyClient(d) === entryKey);
        if (targetIdx !== -1 && results[targetIdx]?.notFound) {
          targetNotFound = true;
          const parentToRefresh = ancestors.length > 0 ? ancestors[ancestors.length - 1].path : state.workspaceRoot;
          await loadDir(parentToRefresh, { quiet: true, wsSeq, skipRender: true });
          if (myLocateSeq !== state.locateSeq || wsSeq !== state.workspaceSeq) return;
        }
      }
    }

    const newlyExpanded = [];
    for (const anc of ancestors) {
      if (!state.expanded.has(anc.key)) {
        state.expanded.add(anc.key);
        newlyExpanded.push(anc.key);
      }
    }

    buildFlatRows();
    const foundRow = targetNotFound
      ? null
      : state.flatRows.find((r) => r.entry && r.entry.pathKey === entry.pathKey);
    if (!foundRow) {
      for (const k of newlyExpanded) {
        state.expanded.delete(k);
      }
      renderTree();

      const relParts = String(entry.relPath || '').split(/[\\/]/).filter(Boolean);
      const looksHiddenOrIgnored =
        Boolean(entry.isHidden || entry.isIgnored) ||
        relParts.some((seg) => seg.startsWith('.') || IGNORED_DIR_NAMES.has(seg.toLowerCase()));
      const directParentKey = ancestors.length > 0 ? ancestors[ancestors.length - 1].key : wsLower;
      if (targetNotFound) {
        showToast(t('fileNotFound'), 2400);
      } else if (!state.showHidden && looksHiddenOrIgnored) {
        showToast(t('fileHidden'), 2600);
      } else if (state.dirTotals.get(directParentKey)?.truncated) {
        showToast(t('dirTruncatedLocate'), 2600);
      } else {
        showToast(t('fileNotFound'), 2400);
      }
      return;
    }

    const keepMulti = isMultiVisualActive();
    clearLocateFlash();
    if (keepMulti) {
      state.focusKey = foundRow.entry.pathKey;
    } else {
      state.selected.clear();
      state.selected.set(foundRow.entry.pathKey, foundRow.entry);
      state.anchorKey = foundRow.entry.pathKey;
      state.focusKey = foundRow.entry.pathKey;
      state.explicitMultiSession = false;
    }
    if (expandTargetDir && foundRow.entry.isDir) {
      state.expanded.add(foundRow.entry.pathKey);
    }
    renderTree();
    scrollKeyIntoView(foundRow.entry.pathKey, { center: true });
    dom.tree.focus({ preventScroll: true });
    triggerLocateFlash(foundRow.entry.pathKey);
  }

  function switchConversationStaged(prevConvId, nextConvId) {
    if (prevConvId) {
      state.stagedByConv.delete(prevConvId);
      if (state.staged.size > 0) {
        state.stagedByConv.set(prevConvId, {
          staged: new Map(state.staged),
          stagedAt: new Map(state.stagedAtByKey),
        });
        while (state.stagedByConv.size > 30) {
          const oldest = state.stagedByConv.keys().next().value;
          state.stagedByConv.delete(oldest);
        }
      }
    }
    const restored = nextConvId ? state.stagedByConv.get(nextConvId) : null;
    state.staged = restored ? new Map(restored.staged) : new Map();
    state.stagedAtByKey = restored ? new Map(restored.stagedAt) : new Map();
    state.lastStagedSig = null;
  }

  function syncPromptTurnClear(convId, incomingPromptSeq, incomingPromptAt) {
    if (!Number.isFinite(incomingPromptSeq) || incomingPromptSeq < 0) return;
    const key = convId || '__default__';
    const prev = state.lastPromptSeqByConv.get(key);
    state.lastPromptSeqByConv.set(key, incomingPromptSeq);
    if (state.lastPromptSeqByConv.size > 50) {
      const oldest = state.lastPromptSeqByConv.keys().next().value;
      state.lastPromptSeqByConv.delete(oldest);
    }
    if (prev === undefined || incomingPromptSeq <= prev) return;
    if (state.staged.size === 0) return;

    const cutoff = Number.isFinite(incomingPromptAt) && incomingPromptAt > 0 ? incomingPromptAt : Infinity;
    let removed = 0;
    for (const k of [...state.staged.keys()]) {
      const stagedAt = state.stagedAtByKey.get(k) || 0;
      if (stagedAt <= cutoff) {
        state.staged.delete(k);
        state.stagedAtByKey.delete(k);
        removed++;
      }
    }
    if (removed > 0) {
      syncRowStates();
      syncModelContext();
    }
  }

  function renderStagedTray() {
    const sig = `${state.lang}|${[...state.staged.keys()].join('|')}`;
    if (sig === state.lastStagedSig) return;
    state.lastStagedSig = sig;
    const count = state.staged.size;
    dom.stagedTray.classList.toggle('visible', count > 0);
    if (count === 0) {
      dom.stagedPills.innerHTML = '';
      return;
    }
    dom.stagedTitle.textContent = t('stagedTitle', { count });
    const frag = document.createDocumentFragment();
    for (const [key, entry] of state.staged.entries()) {
      const pill = document.createElement('span');
      pill.className = 'staged-pill';
      pill.title = entry.relPath || entry.absPath;

      const label = document.createElement('span');
      label.className = 'staged-pill-label';
      label.textContent = `@${entry.name}`;
      label.title = t('locateTitle', { path: entry.relPath || entry.absPath });
      label.addEventListener('click', (e) => {
        e.stopPropagation();
        locateEntryInTree(entry);
      });
      pill.appendChild(label);

      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'staged-pill-x';
      x.textContent = '×';
      x.title = t('removeStagedTitle');
      x.addEventListener('click', (e) => {
        e.stopPropagation();
        unstageEntries([entry]);
      });
      pill.appendChild(x);
      frag.appendChild(pill);
    }
    dom.stagedPills.innerHTML = '';
    dom.stagedPills.appendChild(frag);
  }

  function buildFlatRows() {
    const rows = [];
    let selectableCount = 0;
    state.entriesByKey.clear();
    state.rowIndexByKey.clear();
    if (state.searchQuery.trim()) {
      const list = state.searchResults || [];
      for (const entry of list) {
        state.entriesByKey.set(entry.pathKey, entry);
        state.rowIndexByKey.set(entry.pathKey, rows.length);
        rows.push({ entry, depth: 0, kind: 'search' });
        selectableCount++;
      }
      state.flatRows = rows;
      state.selectableCount = selectableCount;
      return rows;
    }
    if (!state.workspaceRoot) {
      state.flatRows = rows;
      state.selectableCount = 0;
      return rows;
    }
    const rootKey = toPathKeyClient(state.workspaceRoot);
    const walk = (dirKey, depth) => {
      const list = state.dirEntries.get(dirKey);
      if (!Array.isArray(list)) return;
      for (const entry of list) {
        state.entriesByKey.set(entry.pathKey, entry);
        state.rowIndexByKey.set(entry.pathKey, rows.length);
        rows.push({ entry, depth, kind: 'tree' });
        selectableCount++;
        if (entry.isDir && state.expanded.has(entry.pathKey)) {
          if (state.dirLoading.has(entry.pathKey) && !state.dirEntries.has(entry.pathKey)) {
            rows.push({ loadingFor: entry.pathKey, depth: depth + 1, kind: 'loading' });
          } else if (state.dirErrors.has(entry.pathKey)) {
            rows.push({ errorMsg: state.dirErrors.get(entry.pathKey), depth: depth + 1, kind: 'error' });
          } else {
            walk(entry.pathKey, depth + 1);
          }
        }
      }
    };
    walk(rootKey, 0);
    state.flatRows = rows;
    state.selectableCount = selectableCount;
    return rows;
  }

  function renderFooter() {
    if (state.searchQuery.trim()) {
      const n = state.searchResults ? state.searchResults.length : 0;
      dom.footerLeft.textContent = state.searchTruncated ? t('searchTruncated', { n }) : t('searchMatched', { n });
    } else if (state.workspaceRoot) {
      const rootKey = toPathKeyClient(state.workspaceRoot);
      const rootList = state.dirEntries.get(rootKey);
      const count = Array.isArray(rootList) ? rootList.length : 0;
      const meta = state.dirTotals.get(rootKey);
      if (meta && meta.truncated && meta.totalCount > count) {
        dom.footerLeft.textContent = t('dirTruncated', { count, total: meta.totalCount });
      } else {
        dom.footerLeft.textContent = t('dirCount', { count });
      }
    } else {
      dom.footerLeft.textContent = t('noWorkspace');
    }
    const selCount = state.selected.size;
    const stagedCount = state.staged.size;
    if (selCount > 1 && stagedCount > 0) {
      dom.footerRight.textContent = t('footerSelAndStaged', { sel: selCount, staged: stagedCount });
    } else if (selCount > 1) {
      dom.footerRight.textContent = t('footerSel', { sel: selCount });
    } else if (stagedCount > 0) {
      dom.footerRight.textContent = t('footerStaged', { staged: stagedCount });
    } else if (selCount === 1) {
      dom.footerRight.textContent = t('footerSel', { sel: 1 });
    } else {
      dom.footerRight.textContent = '';
    }
  }

  function createRowElement(row, index, renderCtx) {
    if (row.kind === 'loading') {
      const vDepth = Math.min(row.depth, MAX_VISUAL_DEPTH);
      const el = document.createElement('div');
      el.className = 'tree-row';
      el.style.top = `${index * ROW_HEIGHT}px`;
      el.style.paddingLeft = `${8 + vDepth * 14 + 18}px`;
      el.style.color = 'var(--qf-fg-3)';
      el.style.fontSize = '11.5px';
      el.textContent = t('loading');
      return el;
    }
    if (row.kind === 'error') {
      const vDepth = Math.min(row.depth, MAX_VISUAL_DEPTH);
      const el = document.createElement('div');
      el.className = 'tree-row';
      el.style.top = `${index * ROW_HEIGHT}px`;
      el.style.paddingLeft = `${8 + vDepth * 14 + 18}px`;
      el.style.color = 'var(--qf-fg-danger)';
      el.style.fontSize = '11.5px';
      el.textContent = row.errorMsg;
      return el;
    }

    const { entry, depth, kind } = row;
    const vDepth = Math.min(depth, MAX_VISUAL_DEPTH);
    const multiVisual = renderCtx ? renderCtx.multiVisual : isMultiVisualActive();
    const isExpanded = entry.isDir && state.expanded.has(entry.pathKey);
    const folderState = entry.isDir ? getFolderSelectionState(entry.pathKey) : 'none';
    const isSelected = multiVisual
      ? (
        entry.isDir
          ? folderState === 'all'
          : (state.selected.has(entry.pathKey) || (Boolean(renderCtx ? renderCtx.hasSelectedDir : state.selected.size > 0) && hasSelectedAncestor(entry.pathKey)))
      )
      : state.selected.has(entry.pathKey);
    const isPartial = entry.isDir && multiVisual && folderState === 'partial';
    const isStaged = state.staged.has(entry.pathKey);
    const isFocused = entry.pathKey === state.focusKey && !isSelected && !isPartial;
    const isFlashing = entry.pathKey === state.locateFlashKey;
    const iconKey = iconKeyForEntry(entry, isExpanded);
    const checkKind = isPartial ? 'minus' : 'check';

    const el = document.createElement('div');
    el.className = 'tree-row'
      + (isSelected ? ' selected' : '')
      + (isPartial ? ' partial' : '')
      + (isStaged ? ' staged' : '')
      + (isFocused ? ' focused' : '')
      + (isFlashing ? ' locate-flash' : '')
      + (entry.isHidden || entry.isIgnored ? ' hidden-item' : '');
    el.dataset.key = entry.pathKey;
    el.dataset.kind = kind;
    el.dataset.index = String(index);
    el.dataset.iconKey = iconKey;
    el.dataset.checkKind = checkKind;
    el.style.top = `${index * ROW_HEIGHT}px`;
    el.style.paddingLeft = `${6 + vDepth * 14}px`;
    el.title = entry.relPath || entry.absPath;

    if (vDepth > 0) {
      const guides = document.createElement('div');
      guides.className = 'indent-guides';
      for (let g = 0; g < vDepth; g++) {
        const gd = document.createElement('span');
        gd.className = 'indent-guide';
        gd.style.width = `${g === 0 ? 13 : 14}px`;
        guides.appendChild(gd);
      }
      el.appendChild(guides);
    }

    if (kind === 'tree') {
      const chev = document.createElement('span');
      chev.className = 'row-chevron' + (entry.isDir ? (isExpanded ? ' expanded clickable' : ' clickable') : ' placeholder');
      chev.appendChild(cloneIcon('chevron'));
      el.appendChild(chev);
    }

    const check = document.createElement('span');
    check.className = 'row-check';
    check.appendChild(cloneIcon(checkKind));
    el.appendChild(check);

    const icon = document.createElement('span');
    icon.className = 'row-icon';
    icon.appendChild(cloneIcon(iconKey));
    el.appendChild(icon);

    const labelWrap = document.createElement('div');
    labelWrap.className = 'row-label-wrap';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'row-name';
    if (kind === 'search' && state.searchQuery.trim()) {
      appendHighlightedText(nameSpan, entry.name, state.searchQuery);
    } else {
      nameSpan.textContent = entry.name;
    }
    labelWrap.appendChild(nameSpan);
    if (kind === 'search') {
      const parentRel = dirnamePosix(entry.relPath);
      if (parentRel) {
        const sub = document.createElement('span');
        sub.className = 'row-sub';
        sub.textContent = parentRel;
        labelWrap.appendChild(sub);
      }
    }
    el.appendChild(labelWrap);
    return el;
  }

  function ensureViewport() {
    if (state.viewportEl && state.viewportEl.parentNode === dom.tree) {
      return state.viewportEl;
    }
    const vp = document.createElement('div');
    vp.className = 'qf-tree-viewport';
    dom.tree.innerHTML = '';
    dom.tree.appendChild(vp);
    state.viewportEl = vp;
    state.renderedRange = { start: -1, end: -1, rowsRef: null };
    return vp;
  }

  function renderVisibleWindow({ force = false } = {}) {
    const rows = state.flatRows;
    if (!state.viewportEl || rows.length === 0) return;
    const viewH = dom.tree.clientHeight || 600;
    const totalH = rows.length * ROW_HEIGHT;
    const maxScroll = Math.max(0, totalH - viewH);
    if (dom.tree.scrollTop > maxScroll) {
      dom.tree.scrollTop = maxScroll;
    }
    const scrollTop = dom.tree.scrollTop || 0;
    const rawStart = Math.floor(scrollTop / ROW_HEIGHT) - VIRTUAL_OVERSCAN;
    const rawEnd = Math.ceil((scrollTop + viewH) / ROW_HEIGHT) + VIRTUAL_OVERSCAN;
    const startIdx = Math.min(Math.max(0, rawStart), Math.max(0, rows.length - 1));
    const endIdx = Math.min(rows.length - 1, Math.max(startIdx, rawEnd));

    if (
      !force &&
      state.renderedRange.rowsRef === rows &&
      state.renderedRange.start === startIdx &&
      state.renderedRange.end === endIdx
    ) {
      return;
    }
    state.renderedRange = { start: startIdx, end: endIdx, rowsRef: rows };

    const multiVisual = isMultiVisualActive();
    let hasSelectedDir = false;
    if (state.selected.size > 0) {
      for (const e of state.selected.values()) {
        if (e && e.isDir) { hasSelectedDir = true; break; }
      }
    }
    const renderCtx = { multiVisual, hasSelectedDir };
    const frag = document.createDocumentFragment();
    for (let i = startIdx; i <= endIdx; i++) {
      frag.appendChild(createRowElement(rows[i], i, renderCtx));
    }
    state.viewportEl.innerHTML = '';
    state.viewportEl.appendChild(frag);
  }

  function scrollKeyIntoView(key, { center = false } = {}) {
    const rowIdx = state.rowIndexByKey.has(key) ? state.rowIndexByKey.get(key) : -1;
    if (rowIdx === -1) return false;
    const top = rowIdx * ROW_HEIGHT;
    const bottom = top + ROW_HEIGHT;
    const viewH = dom.tree.clientHeight || 600;
    const totalH = state.flatRows.length * ROW_HEIGHT;
    const maxScroll = Math.max(0, totalH - viewH);
    const curTop = dom.tree.scrollTop || 0;
    if (center) {
      dom.tree.scrollTop = Math.max(0, Math.min(maxScroll, Math.round(top - (viewH - ROW_HEIGHT) / 2)));
    } else if (top < curTop) {
      dom.tree.scrollTop = top;
    } else if (bottom > curTop + viewH) {
      dom.tree.scrollTop = Math.max(0, bottom - viewH);
    }
    renderVisibleWindow();
    return true;
  }

  function renderTree({ resetScroll = false } = {}) {
    renderHeader();
    renderStagedTray();

    if (!state.workspaceRoot) {
      dom.tree.classList.toggle('multi-active', isMultiVisualActive());
      state.viewportEl = null;
      state.renderedRange = { start: -1, end: -1, rowsRef: null };
      dom.tree.innerHTML = '';
      if (state.bootstrapping) {
        dom.tree.innerHTML = `<div class="state-box">${esc(t('connectingWorkspace'))}</div>`;
        renderSelectionBar();
        renderFooter();
        return;
      }
      const box = document.createElement('div');
      box.className = 'state-box';
      const title = document.createElement('div');
      title.style.fontWeight = '500';
      title.style.color = 'var(--qf-fg-2)';
      title.textContent = t('emptyNoWsTitle');
      box.appendChild(title);
      const sub = document.createElement('div');
      sub.style.cssText = 'font-size:11.5px;color:var(--qf-fg-3);line-height:1.45;max-width:240px;';
      sub.textContent = t('emptyNoWsSub');
      box.appendChild(sub);
      const btnRow = document.createElement('div');
      btnRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:2px;';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-btn primary';
      btn.textContent = t('emptyPickBtn');
      btn.onclick = () => triggerFolderPicker();
      btnRow.appendChild(btn);
      const manualBtn = document.createElement('button');
      manualBtn.type = 'button';
      manualBtn.className = 'state-btn';
      manualBtn.textContent = t('emptyManualBtn');
      manualBtn.onclick = (e) => {
        e.stopPropagation();
        closeContextMenu();
        renderWsMenu();
        state.paneWasHidden = false;
        state.wsMenuOpenedAt = Date.now();
        dom.wsMenu.classList.add('open');
        dom.wsAddBox.classList.add('open');
        dom.wsAddInput.focus();
      };
      btnRow.appendChild(manualBtn);
      box.appendChild(btnRow);
      dom.tree.appendChild(box);
      renderSelectionBar();
      renderFooter();
      return;
    }

    if (state.loadingRoot && !state.rootLoadedOnce) {
      dom.tree.classList.toggle('multi-active', isMultiVisualActive());
      state.viewportEl = null;
      state.renderedRange = { start: -1, end: -1, rowsRef: null };
      dom.tree.innerHTML = `<div class="state-box">${esc(t('loadingList'))}</div>`;
      renderSelectionBar();
      renderFooter();
      return;
    }

    if (state.rootError && !state.dirEntries.has(toPathKeyClient(state.workspaceRoot))) {
      dom.tree.classList.toggle('multi-active', isMultiVisualActive());
      state.viewportEl = null;
      state.renderedRange = { start: -1, end: -1, rowsRef: null };
      state.flatRows = [];
      state.selectableCount = 0;
      state.entriesByKey.clear();
      state.rowIndexByKey.clear();
      dom.tree.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'state-box';
      const msg = document.createElement('div');
      msg.textContent = state.rootError;
      box.appendChild(msg);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'state-btn';
      btn.textContent = t('retry');
      btn.onclick = () => loadWorkspace(state.workspaceRoot, { forceRefresh: true });
      box.appendChild(btn);
      dom.tree.appendChild(box);
      renderSelectionBar();
      renderFooter();
      return;
    }

    const rows = buildFlatRows();
    const multiVisual = isMultiVisualActive();
    state.folderSelMap = multiVisual && state.selected.size > 0 ? computeFolderSelectionMap() : new Map();
    dom.tree.classList.toggle('multi-active', multiVisual);
    if (rows.length === 0) {
      state.viewportEl = null;
      state.renderedRange = { start: -1, end: -1, rowsRef: null };
      dom.tree.innerHTML = `<div class="state-box">${esc(state.searchQuery.trim() ? t('noMatches') : t('emptyDir'))}</div>`;
      renderSelectionBar();
      renderFooter();
      return;
    }

    const vp = ensureViewport();
    vp.style.height = `${rows.length * ROW_HEIGHT}px`;
    if (resetScroll) {
      dom.tree.scrollTop = 0;
    }
    renderVisibleWindow({ force: true });
    renderSelectionBar();
    renderFooter();
  }

  // Zero-flicker in-place row state sync (preserves DOM identity so dblclick never drops!)
  function syncRowStates() {
    const multiVisual = isMultiVisualActive();
    state.folderSelMap = multiVisual && state.selected.size > 0 ? computeFolderSelectionMap() : new Map();
    let hasSelectedDir = false;
    if (state.selected.size > 0) {
      for (const e of state.selected.values()) {
        if (e && e.isDir) { hasSelectedDir = true; break; }
      }
    }
    dom.tree.classList.toggle('multi-active', multiVisual);
    const rowEls = dom.tree.querySelectorAll('.tree-row[data-key]');
    for (const el of rowEls) {
      const key = el.dataset.key;
      const entry = state.entriesByKey.get(key) || state.selected.get(key);
      if (!entry) continue;
      const isExpanded = entry.isDir && state.expanded.has(key);
      const folderState = entry.isDir ? getFolderSelectionState(key) : 'none';
      const isSelected = multiVisual
        ? (entry.isDir ? folderState === 'all' : (state.selected.has(key) || (hasSelectedDir && hasSelectedAncestor(key))))
        : state.selected.has(key);
      const isPartial = entry.isDir && multiVisual && folderState === 'partial';
      el.classList.toggle('selected', isSelected);
      el.classList.toggle('partial', isPartial);
      el.classList.toggle('staged', state.staged.has(key));
      el.classList.toggle('focused', key === state.focusKey && !isSelected && !isPartial);
      el.classList.toggle('locate-flash', key === state.locateFlashKey);

      const iconKey = iconKeyForEntry(entry, isExpanded);
      if (el.dataset.iconKey !== iconKey) {
        el.dataset.iconKey = iconKey;
        const iconEl = el.querySelector('.row-icon');
        if (iconEl) iconEl.replaceChildren(cloneIcon(iconKey));
      }
      const checkKind = isPartial ? 'minus' : 'check';
      if (el.dataset.checkKind !== checkKind) {
        el.dataset.checkKind = checkKind;
        const checkEl = el.querySelector('.row-check');
        if (checkEl) checkEl.replaceChildren(cloneIcon(checkKind));
      }
    }
    dom.btnMultiSelect.classList.toggle('active', state.multiSelectMode);
    dom.btnMultiSelect.title = state.multiSelectMode ? t('exitMulti') : t('enterMulti');
    renderSelectionBar();
    renderStagedTray();
    renderFooter();
  }

  function clearSelection({ exitMultiMode = false } = {}) {
    clearLocateFlash();
    state.selected.clear();
    state.anchorKey = null;
    state.focusKey = null;
    state.explicitMultiSession = false;
    if (exitMultiMode) state.multiSelectMode = false;
    syncRowStates();
  }

  function selectAllVisible() {
    const leafRows = getAllSelectableLeafRows();
    if (leafRows.length === 0) return;
    clearLocateFlash();
    state.selected.clear();
    const dirKeysInList = new Set(
      leafRows.filter((r) => r.entry.isDir).map((r) => r.entry.pathKey),
    );
    for (const r of leafRows) {
      const k = r.entry.pathKey;
      let coveredByDir = false;
      if (dirKeysInList.size > 0) {
        for (const dk of dirKeysInList) {
          if (isDescendantKey(k, dk)) {
            coveredByDir = true;
            break;
          }
        }
      }
      if (!coveredByDir) {
        state.selected.set(k, r.entry);
      }
    }
    state.anchorKey = leafRows[0].entry.pathKey;
    state.focusKey = leafRows[leafRows.length - 1].entry.pathKey;
    state.explicitMultiSession = state.selected.size > 0;
    syncRowStates();
  }

  function selectOnly(entryOrKey) {
    const entry =
      typeof entryOrKey === 'object' && entryOrKey
        ? entryOrKey
        : (state.entriesByKey.get(entryOrKey) || state.staged.get(entryOrKey) || state.selected.get(entryOrKey));
    if (!entry) return;
    clearLocateFlash();
    state.selected.clear();
    state.selected.set(entry.pathKey, entry);
    state.anchorKey = entry.pathKey;
    state.focusKey = entry.pathKey;
    state.explicitMultiSession = false;
    syncRowStates();
  }

  function toggleEntrySelection(entry, { explicitMulti = false } = {}) {
    if (!entry) return;
    const key = entry.pathKey;
    state.focusKey = key;
    if (entry.isDir) {
      const fState = getFolderSelectionState(key);
      const hasLoadedNonEmpty =
        state.dirEntries.has(key) &&
        state.dirEntries.get(key).length > 0 &&
        !state.dirTotals.get(key)?.truncated;
      if (fState === 'all') {
        if (hasSelectedAncestor(key) && !state.selected.has(key)) {
          materializeAncestorExcluding(key);
        } else {
          removeFolderAndDescendants(key);
        }
        if (state.anchorKey === key || (state.anchorKey && isDescendantKey(state.anchorKey, key))) {
          const remaining = [...state.selected.keys()];
          state.anchorKey = remaining.length > 0 ? remaining[remaining.length - 1] : null;
        }
      } else if (fState === 'partial') {
        if (hasLoadedNonEmpty) {
          selectAllLoadedUnder(key);
        } else {
          removeFolderAndDescendants(key);
          state.selected.set(key, entry);
        }
        state.anchorKey = key;
      } else {
        if (state.expanded.has(key) && hasLoadedNonEmpty) {
          selectAllLoadedUnder(key);
        } else {
          state.selected.set(key, entry);
        }
        state.anchorKey = key;
      }
    } else {
      if (state.selected.has(key)) {
        state.selected.delete(key);
        if (state.anchorKey === key) {
          const remaining = [...state.selected.keys()];
          state.anchorKey = remaining.length > 0 ? remaining[remaining.length - 1] : null;
        }
      } else if (hasSelectedAncestor(key)) {
        materializeAncestorExcluding(key);
      } else {
        state.selected.set(key, entry);
        state.anchorKey = key;
      }
    }
    if (state.selected.size === 0) {
      state.explicitMultiSession = false;
    } else if (explicitMulti) {
      state.explicitMultiSession = true;
    }
    clearLocateFlash();
    syncRowStates();
  }

  function handleRangeSelect(targetKey, { additive = false } = {}) {
    const selectableRows = getVisibleSelectableRows();
    const targetIdx = selectableRows.findIndex((r) => r.entry.pathKey === targetKey);
    if (targetIdx === -1) return;

    let anchorIdx = -1;
    if (state.anchorKey) {
      anchorIdx = selectableRows.findIndex((r) => r.entry.pathKey === state.anchorKey);
    }
    if (anchorIdx === -1 && state.focusKey) {
      anchorIdx = selectableRows.findIndex((r) => r.entry.pathKey === state.focusKey);
    }
    if (anchorIdx === -1) {
      anchorIdx = selectableRows.findIndex((r) => isEffectivelySelected(r.entry));
    }
    if (anchorIdx === -1) {
      anchorIdx = targetIdx;
    }

    const [lo, hi] = anchorIdx < targetIdx ? [anchorIdx, targetIdx] : [targetIdx, anchorIdx];
    if (!additive) state.selected.clear();
    for (let i = lo; i <= hi; i++) {
      const e = selectableRows[i].entry;
      const isExpandedNonEmpty =
        selectableRows[i].kind === 'tree' &&
        e.isDir &&
        state.expanded.has(e.pathKey) &&
        (state.dirEntries.get(e.pathKey)?.length > 0) &&
        !state.dirTotals.get(e.pathKey)?.truncated;
      if (isExpandedNonEmpty) {
        if (i < hi && isDescendantKey(selectableRows[i + 1].entry.pathKey, e.pathKey)) {
          continue;
        }
        selectAllLoadedUnder(e.pathKey);
        continue;
      }
      if (hasSelectedAncestor(e.pathKey)) continue;
      if (e.isDir) removeFolderAndDescendants(e.pathKey);
      state.selected.set(e.pathKey, e);
    }
    state.anchorKey = selectableRows[anchorIdx].entry.pathKey;
    state.focusKey = targetKey;
    if (state.selected.size >= 2 || (additive && state.selected.size >= 1)) {
      state.explicitMultiSession = true;
    } else if (state.selected.size <= 1 && !additive) {
      state.explicitMultiSession = false;
    }
    clearLocateFlash();
    syncRowStates();
  }

  function handleRowClick(e, entry, kind) {
    const key = entry.pathKey;

    if (e.shiftKey) {
      handleRangeSelect(key, { additive: e.ctrlKey || e.metaKey || state.multiSelectMode });
      return;
    }

    if (e.ctrlKey || e.metaKey) {
      toggleEntrySelection(entry, { explicitMulti: true });
      return;
    }

    if (entry.isDir) {
      if (kind === 'tree') {
        toggleDir(entry);
      } else {
        state.lastSearchDirJump = { key, at: Date.now() };
        locateEntryInTree(entry, { forceTree: true, expandTargetDir: true });
      }
      return;
    }

    if (state.multiSelectMode) {
      toggleEntrySelection(entry);
      return;
    }

    state.multiSelectMode = false;
    selectOnly(entry);
  }

  let deferredFlushTimer = null;

  function isTreeInteractionFrozen() {
    return Boolean(
      state.treePointerDown ||
      Date.now() < state.treeFreezeUntil ||
      dom.ctxMenu.classList.contains('open'),
    );
  }

  function hasPendingQuietUpdates() {
    return state.pendingQuietDirUpdates.size > 0 || Boolean(state.pendingQuietSearchUpdate);
  }

  function clearPendingQuietUpdates() {
    state.pendingQuietDirUpdates.clear();
    state.pendingQuietSearchUpdate = null;
    clearTimeout(deferredFlushTimer);
    deferredFlushTimer = null;
  }

  function getParentAbsPath(absPath) {
    if (typeof absPath !== 'string' || !absPath.trim()) return null;
    const isWin = isWinStylePath(absPath);
    const sep = isWin ? '\\' : '/';
    let norm = absPath.replace(isWin ? /\//g : /\\/g, sep);
    if (isWin && /^[a-zA-Z]:\\+$/.test(norm)) return null;
    if (!isWin && /^\/+$/.test(norm)) return null;
    norm = norm.replace(/[\\/]+$/, '');
    const idx = norm.lastIndexOf(sep);
    if (idx < 0) return null;
    if (idx === 0) return isWin ? null : '/';
    let parent = norm.slice(0, idx);
    if (isWin && /^[a-zA-Z]:$/.test(parent)) parent += '\\';
    return parent;
  }

  function scheduleDeferredFlush() {
    clearTimeout(deferredFlushTimer);
    deferredFlushTimer = null;
    if (!hasPendingQuietUpdates()) return;
    if (state.treePointerDown || dom.ctxMenu.classList.contains('open')) return;
    const delay = Math.max(0, state.treeFreezeUntil - Date.now()) + 10;
    deferredFlushTimer = setTimeout(() => {
      deferredFlushTimer = null;
      flushPendingQuietUpdates();
    }, delay);
  }

  function applyDirUpdate(payload) {
    if (!payload || payload.wsSeq !== state.workspaceSeq || payload.showHidden !== state.showHidden) {
      return false;
    }
    const { dirKey, rootKey, quiet, kind } = payload;
    if (kind === 'ok') {
      const prevList = state.dirEntries.get(dirKey);
      const prevMeta = state.dirTotals.get(dirKey);
      const hadError = state.dirErrors.has(dirKey);
      const entries = payload.entries;
      const totalCount = payload.totalCount;
      const truncated = payload.truncated;
      const nextSig = entriesSignature(entries, totalCount, truncated);
      const prevSig = Array.isArray(prevList)
        ? entriesSignature(prevList, prevMeta?.totalCount ?? prevList.length, Boolean(prevMeta?.truncated))
        : null;
      const sameSignature = prevSig !== null && prevSig === nextSig;

      state.dirErrors.delete(dirKey);
      state.dirLoadedAt.set(dirKey, Date.now());
      if (typeof payload.dirSig === 'string') {
        state.dirSigs.set(dirKey, payload.dirSig);
      }
      if (dirKey === rootKey) {
        state.rootLoadedOnce = true;
        state.rootError = null;
      }

      if (!(quiet && !hadError && sameSignature)) {
        state.dirEntries.set(dirKey, entries);
        state.dirTotals.set(dirKey, { totalCount, truncated });
        if (!truncated) {
          pruneDeletedFromSelection(dirKey, entries);
          pruneDeletedSubdirs(dirKey, entries);
        }
        for (let i = 0; i < entries.length; i++) {
          const child = entries[i];
          if (
            child.isDir &&
            state.expanded.has(child.pathKey) &&
            !state.dirEntries.has(child.pathKey) &&
            !state.dirLoading.has(child.pathKey)
          ) {
            loadDir(child.absPath, { quiet: true, wsSeq: payload.wsSeq });
          }
        }
        return true;
      }
      return false;
    }
    if (kind === 'notFound') {
      state.expanded.delete(dirKey);
      state.dirEntries.delete(dirKey);
      state.dirTotals.delete(dirKey);
      state.dirErrors.delete(dirKey);
      state.dirSigs.delete(dirKey);
      state.dirLoadedAt.delete(dirKey);
      removeFolderAndDescendants(dirKey);
      return true;
    }
    if (kind === 'error') {
      state.dirErrors.set(dirKey, payload.msg);
      state.dirSigs.set(dirKey, '__ERROR__');
      if (dirKey === rootKey) {
        state.rootError = payload.msg;
      }
      return true;
    }
    return false;
  }

  function flushPendingQuietUpdates() {
    if (isTreeInteractionFrozen()) {
      scheduleDeferredFlush();
      return;
    }
    clearTimeout(deferredFlushTimer);
    deferredFlushTimer = null;
    let needRender = false;
    if (state.pendingQuietDirUpdates.size > 0) {
      const updates = [...state.pendingQuietDirUpdates.values()].sort(
        (a, b) => a.dirKey.length - b.dirKey.length,
      );
      state.pendingQuietDirUpdates.clear();
      for (let i = 0; i < updates.length; i++) {
        if (applyDirUpdate(updates[i])) {
          needRender = true;
        }
      }
    }
    if (state.pendingQuietSearchUpdate) {
      const su = state.pendingQuietSearchUpdate;
      state.pendingQuietSearchUpdate = null;
      if (
        su.wsSeq === state.workspaceSeq &&
        su.searchSeq === state.searchSeq &&
        su.showHidden === state.showHidden &&
        Boolean(state.searchQuery.trim())
      ) {
        state.searchResults = su.entries;
        state.searchTruncated = su.truncated;
        needRender = true;
      }
    }
    if (needRender) {
      renderTree({ resetScroll: false });
    }
  }

  async function refreshParentIfEntryMissing(entry, err) {
    if (!entry || !state.workspaceRoot) return;
    const msg = String(err?.message || err || '');
    if (!/does not exist|not found|ENOENT|不存在|已被删除/i.test(msg)) return;
    state.treePointerDown = false;
    state.treeFreezeUntil = 0;
    if (state.searchQuery.trim()) {
      await runSearch(state.searchQuery, { quiet: true });
      return;
    }
    const rootKey = toPathKeyClient(state.workspaceRoot);
    const parentAbs = getParentAbsPath(entry.absPath);
    if (parentAbs) {
      const parentKey = toPathKeyClient(parentAbs);
      if (parentKey === rootKey || isDescendantKey(parentKey, rootKey)) {
        await loadDir(parentAbs, { quiet: true });
        return;
      }
    }
    await loadDir(state.workspaceRoot, { quiet: true });
  }

  async function loadDir(dirPath, { quiet = false, wsSeq = state.workspaceSeq, skipRender = false } = {}) {
    if (!state.workspaceRoot) return { ok: false, notFound: false };
    const wsRoot = state.workspaceRoot;
    const rootKey = toPathKeyClient(wsRoot);
    const dirKey = toPathKeyClient(dirPath);
    const reqShowHidden = state.showHidden;
    const nextSeq = (state.dirSeq.get(dirKey) || 0) + 1;
    state.dirSeq.set(dirKey, nextSeq);

    const prevList = state.dirEntries.get(dirKey);
    const prevMeta = state.dirTotals.get(dirKey);
    const hadError = state.dirErrors.has(dirKey);
    let shownLoading = false;
    let loadingTimer = null;

    if (!quiet) {
      state.pendingQuietDirUpdates.delete(dirKey);
      state.dirErrors.delete(dirKey);
      loadingTimer = setTimeout(() => {
        if (wsSeq !== state.workspaceSeq || reqShowHidden !== state.showHidden || state.dirSeq.get(dirKey) !== nextSeq) return;
        if (dirKey !== rootKey && !state.expanded.has(dirKey)) return;
        shownLoading = true;
        state.dirLoading.add(dirKey);
        if (dirKey === rootKey) state.loadingRoot = true;
        renderTree();
      }, LOADING_INDICATOR_DELAY_MS);
    }

    let shouldRender = false;
    let result = { ok: false, notFound: false };
    try {
      const data = await callTool('qf_list_dir', {
        workspaceRoot: wsRoot,
        dirPath,
        showHidden: reqShowHidden,
      });
      if (wsSeq !== state.workspaceSeq || reqShowHidden !== state.showHidden) return { ok: false, notFound: false };
      if (state.dirSeq.get(dirKey) !== nextSeq) return { ok: false, notFound: false };
      const entries = Array.isArray(data.entries) ? data.entries : [];
      const totalCount = Number.isFinite(data.totalCount) ? data.totalCount : entries.length;
      const truncated = Boolean(data.truncated);
      const dirSig = typeof data.dirSig === 'string' ? data.dirSig : null;
      const nextSig = entriesSignature(entries, totalCount, truncated);
      const prevSig = Array.isArray(prevList)
        ? entriesSignature(prevList, prevMeta?.totalCount ?? prevList.length, Boolean(prevMeta?.truncated))
        : null;
      const sameSignature = prevSig !== null && prevSig === nextSig;

      const payload = {
        kind: 'ok',
        wsSeq,
        showHidden: reqShowHidden,
        dirKey,
        rootKey,
        quiet,
        entries,
        totalCount,
        truncated,
        dirSig,
      };
      if (quiet && isTreeInteractionFrozen()) {
        if (!hadError && sameSignature) {
          state.dirLoadedAt.set(dirKey, Date.now());
          if (dirSig !== null) state.dirSigs.set(dirKey, dirSig);
        } else {
          state.pendingQuietDirUpdates.set(dirKey, payload);
          scheduleDeferredFlush();
        }
      } else {
        state.pendingQuietDirUpdates.delete(dirKey);
        shouldRender = applyDirUpdate(payload);
      }
      result = { ok: true, notFound: false };
    } catch (err) {
      if (wsSeq !== state.workspaceSeq || reqShowHidden !== state.showHidden) return { ok: false, notFound: false };
      if (state.dirSeq.get(dirKey) !== nextSeq) return { ok: false, notFound: false };
      const msg = err?.message || t('readDirFailed');
      const isNotFound =
        dirKey !== rootKey && /不存在|已被删除|ENOENT|does not exist|not found|deleted/i.test(msg);
      const payload = isNotFound
        ? {
          kind: 'notFound',
          wsSeq,
          showHidden: reqShowHidden,
          dirKey,
          rootKey,
          quiet,
          dirSig: '__MISSING__',
        }
        : {
          kind: 'error',
          wsSeq,
          showHidden: reqShowHidden,
          dirKey,
          rootKey,
          quiet,
          msg,
          dirSig: '__ERROR__',
        };
      if (quiet && isTreeInteractionFrozen()) {
        state.pendingQuietDirUpdates.set(dirKey, payload);
        scheduleDeferredFlush();
      } else {
        state.pendingQuietDirUpdates.delete(dirKey);
        shouldRender = applyDirUpdate(payload);
      }
      result = { ok: false, notFound: isNotFound };
    } finally {
      if (loadingTimer) clearTimeout(loadingTimer);
      if (wsSeq === state.workspaceSeq && reqShowHidden === state.showHidden && state.dirSeq.get(dirKey) === nextSeq) {
        state.dirLoading.delete(dirKey);
        if (dirKey === rootKey) state.loadingRoot = false;
        if (!skipRender && (shouldRender || shownLoading) && (dirKey === rootKey || state.expanded.has(dirKey) || result.notFound)) {
          renderTree();
        }
      }
    }
    return result;
  }

  function toggleDir(entry) {
    const key = entry.pathKey;
    if (state.expanded.has(key)) {
      if (
        state.lastSearchDirJump &&
        state.lastSearchDirJump.key === key &&
        Date.now() - state.lastSearchDirJump.at < 350
      ) {
        return;
      }
      state.expanded.delete(key);
      pruneHiddenSingleSelectionIfNormal();
      renderTree();
    } else {
      state.expanded.add(key);
      if (state.dirEntries.has(key)) {
        renderTree();
        const now = Date.now();
        const toRefresh = [];
        if (now - (state.dirLoadedAt.get(key) || 0) >= 1500) {
          toRefresh.push(entry.absPath);
        }
        for (const expKey of state.expanded) {
          if (isDescendantKey(expKey, key) && now - (state.dirLoadedAt.get(expKey) || 0) >= 1500) {
            const descEntry = state.entriesByKey.get(expKey);
            if (descEntry && descEntry.isDir) toRefresh.push(descEntry.absPath);
          }
        }
        for (const p of toRefresh) {
          loadDir(p, { quiet: true });
        }
      } else {
        // Immediate tactile feedback on clicked row before data arrives
        const rowEl = state.viewportEl?.querySelector(`.tree-row[data-key="${CSS.escape(key)}"]`);
        if (rowEl) {
          const chev = rowEl.querySelector('.row-chevron');
          if (chev) chev.classList.add('expanded');
          const iconEl = rowEl.querySelector('.row-icon');
          if (iconEl) iconEl.replaceChildren(cloneIcon('folderOpen'));
          rowEl.dataset.iconKey = 'folderOpen';
        }
        loadDir(entry.absPath, { quiet: false });
      }
    }
  }

  async function refreshAllExpanded({ quiet = true, includeRoot = true } = {}) {
    if (!state.workspaceRoot) return;
    if (state.searchQuery.trim()) {
      await runSearch(state.searchQuery, { quiet });
      return;
    }
    const wsSeq = state.workspaceSeq;
    const dirs = includeRoot ? [state.workspaceRoot] : [];
    for (const expKey of state.expanded) {
      const entry = state.entriesByKey.get(expKey);
      if (entry && entry.isDir) dirs.push(entry.absPath);
    }
    if (dirs.length === 0) return;
    state.lastFullRefreshAt = Date.now();
    await Promise.all(dirs.map((d) => loadDir(d, { quiet, wsSeq })));
  }

  async function loadWorkspace(
    wsPath,
    {
      preserveExpanded = false,
      forceRefresh = false,
      clearSearch = false,
      preloadedRootListing = null,
    } = {},
  ) {
    if (!wsPath) {
      const prevRoot = state.workspaceRoot;
      state.workspaceSeq++;
      state.searchSeq++;
      state.locateSeq++;
      clearLocateFlash();
      if (prevRoot !== null) {
        closeContextMenu();
        closeWsMenu();
      }
      clearTimeout(searchDebounce);
      clearPendingQuietUpdates();
      state.workspaceRoot = null;
      state.rootLoadedOnce = false;
      state.rootError = null;
      state.loadingRoot = false;
      state.dirEntries.clear();
      state.dirTotals.clear();
      state.dirSigs.clear();
      state.searchWatchSigs.clear();
      state.dirLoadedAt.clear();
      state.dirErrors.clear();
      state.dirLoading.clear();
      state.dirSeq.clear();
      state.expanded.clear();
      state.entriesByKey.clear();
      state.rowIndexByKey.clear();
      state.flatRows = [];
      state.selectableCount = 0;
      state.multiSelectMode = false;
      state.explicitMultiSession = false;
      state.selected.clear();
      state.folderSelMap.clear();
      state.anchorKey = null;
      state.focusKey = null;
      state.searchQuery = '';
      state.searchResults = null;
      state.searchTruncated = false;
      dom.searchInput.value = '';
      dom.searchClear.classList.remove('visible');
      renderTree();
      return;
    }
    const prevRoot = state.workspaceRoot;
    const prevKey = prevRoot ? toPathKeyClient(prevRoot) : null;
    const nextKey = toPathKeyClient(wsPath);
    const changed = !prevKey || prevKey !== nextKey;
    if (!changed && !forceRefresh) return;

    state.workspaceSeq++;
    const wsSeq = state.workspaceSeq;
    let restoredFromCache = false;
    let appliedPreload = false;

    if (changed) {
      if (prevKey && state.dirEntries.has(prevKey)) {
        saveWorkspaceSnapshot(prevRoot);
      }
      state.workspaceRoot = wsPath;
      renderHeader();
      state.searchSeq++;
      state.locateSeq++;
      clearLocateFlash();
      closeContextMenu();
      closeWsMenu();
      clearPendingQuietUpdates();
      state.searchWatchSigs.clear();
      state.dirLoadedAt.clear();
      state.dirErrors.clear();
      state.dirLoading.clear();
      state.dirSeq.clear();
      state.entriesByKey.clear();
      state.rowIndexByKey.clear();
      state.folderSelMap.clear();
      state.multiSelectMode = false;
      state.explicitMultiSession = false;
      state.selected.clear();
      state.anchorKey = null;
      state.focusKey = null;
      state.rootError = null;
      clearTimeout(toastTimer);
      dom.toast.classList.remove('show');

      const cached = state.workspaceCache.get(nextKey);
      if (cached) {
        state.dirEntries = new Map(cached.dirEntries);
        state.dirTotals = new Map(cached.dirTotals);
        state.dirSigs = new Map(cached.dirSigs || []);
        state.expanded = preserveExpanded ? state.expanded : new Set(cached.expanded);
        state.rootLoadedOnce = state.dirEntries.has(nextKey);
        restoredFromCache = state.rootLoadedOnce;
      } else {
        state.dirEntries.clear();
        state.dirTotals.clear();
        state.dirSigs.clear();
        state.flatRows = [];
        state.selectableCount = 0;
        if (!preserveExpanded) state.expanded.clear();
        state.rootLoadedOnce = false;
      }

      if (clearSearch) {
        clearTimeout(searchDebounce);
        state.searchQuery = '';
        state.searchResults = null;
        state.searchTruncated = false;
        dom.searchInput.value = '';
        dom.searchClear.classList.remove('visible');
      }
    } else {
      state.workspaceRoot = wsPath;
    }

    if (
      preloadedRootListing &&
      typeof preloadedRootListing === 'object' &&
      Array.isArray(preloadedRootListing.entries) &&
      typeof preloadedRootListing.dirPath === 'string' &&
      toPathKeyClient(preloadedRootListing.dirPath) === nextKey
    ) {
      const totalCount = Number.isFinite(preloadedRootListing.totalCount)
        ? preloadedRootListing.totalCount
        : preloadedRootListing.entries.length;
      state.dirEntries.set(nextKey, preloadedRootListing.entries);
      state.dirTotals.set(nextKey, {
        totalCount,
        truncated: Boolean(preloadedRootListing.truncated),
      });
      if (typeof preloadedRootListing.dirSig === 'string') {
        state.dirSigs.set(nextKey, preloadedRootListing.dirSig);
      } else {
        state.dirSigs.delete(nextKey);
      }
      state.dirLoadedAt.set(nextKey, Date.now());
      if (!preloadedRootListing.truncated) {
        pruneDeletedSubdirs(nextKey, preloadedRootListing.entries);
      }
      state.rootLoadedOnce = true;
      state.rootError = null;
      appliedPreload = true;
    }

    if (changed && !clearSearch && state.searchQuery.trim()) {
      state.searchResults = null;
      await runSearch(state.searchQuery, { quiet: false });
      return;
    }

    if (state.dirEntries.has(nextKey)) {
      renderTree({ resetScroll: changed });
      if (appliedPreload) {
        if (restoredFromCache && state.expanded.size > 0) {
          refreshAllExpanded({ quiet: true, includeRoot: false });
        }
        return;
      }
      if (restoredFromCache) {
        refreshAllExpanded({ quiet: true, includeRoot: true });
        return;
      }
      if (forceRefresh) {
        await loadDir(wsPath, { quiet: true, wsSeq });
      }
      return;
    }

    await loadDir(wsPath, { quiet: false, wsSeq });
  }

  async function syncModelContext(explicitMessageIfEmpty) {
    const seq = ++state.modelContextSeq;
    const content = [];
    for (const entry of state.staged.values()) {
      content.push({
        type: 'text',
        text: [
          `User referenced workspace ${entry.isDir ? 'folder' : 'file'}:`,
          `- Relative Path: ${entry.relPath || entry.name}`,
          `- Absolute Path: ${entry.absPath}`,
          `(Use your file/directory reading tool on the absolute path above to inspect its contents.)`,
        ].join('\n'),
        _meta: {
          'com.google.antigravity/ui': {
            label: `@${entry.name}`,
            description: entry.relPath || entry.absPath,
          },
        },
      });
    }
    try {
      await app.updateModelContext({ content });
      if (seq !== state.modelContextSeq) return false;
      if (explicitMessageIfEmpty && content.length === 0) {
        showToast(explicitMessageIfEmpty);
      }
      return true;
    } catch (err) {
      if (seq === state.modelContextSeq) {
        showToast(t('updateCtxFailed', { msg: err?.message || err }), 2600);
      }
      return false;
    }
  }

  async function stageEntries(entries) {
    const valid = entries.filter(Boolean);
    if (valid.length === 0) return;
    const now = Date.now();
    for (const entry of valid) {
      state.staged.set(entry.pathKey, entry);
      state.stagedAtByKey.set(entry.pathKey, now);
    }
    syncRowStates();
    const ok = await syncModelContext();
    if (ok) {
      showToast(
        valid.length === 1
          ? t('stagedOne', { name: valid[0].name })
          : t('stagedMany', { count: valid.length }),
      );
    }
  }

  async function unstageEntries(entries) {
    const valid = entries.filter(Boolean);
    let removed = 0;
    for (const entry of valid) {
      if (state.staged.delete(entry.pathKey)) removed++;
      state.stagedAtByKey.delete(entry.pathKey);
    }
    syncRowStates();
    // Always sync even when local map did not have the entry (clears stale pills after iframe reload)
    const ok = await syncModelContext();
    if (ok) {
      if (removed === 1) showToast(t('unstagedOne', { name: valid[0]?.name || '' }));
      else if (removed > 1) showToast(t('unstagedMany', { count: removed }));
      else showToast(state.staged.size === 0 ? t('clearedStaged') : t('syncedStaged'));
    }
  }

  async function clearAllStaged() {
    state.staged.clear();
    state.stagedAtByKey.clear();
    syncRowStates();
    const ok = await syncModelContext(t('clearedStaged'));
    if (!ok) syncRowStates();
  }

  async function revealEntry(entry) {
    if (!entry || !state.workspaceRoot) return;
    try {
      await callTool('qf_reveal_in_explorer', {
        workspaceRoot: state.workspaceRoot,
        targetPath: entry.absPath,
      });
      showToast(t('revealedOk'));
    } catch (err) {
      showToast(t('revealFailed', { msg: err?.message || err }), 2600);
      refreshParentIfEntryMissing(entry, err);
    }
  }

  function extractHostContextHints() {
    const hints = {};
    const ctx = app.getHostContext() || {};
    const checkObj = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      for (const k of ['conversationId', 'convId', 'cascadeId', 'trajectoryId', 'sessionId']) {
        if (!hints.conversationId && typeof obj[k] === 'string' && obj[k].trim()) {
          hints.conversationId = obj[k].trim();
        }
      }
      if (!hints.workspacePath && typeof obj.workspacePath === 'string' && obj.workspacePath.trim()) {
        hints.workspacePath = obj.workspacePath.trim();
      }
      if (!hints.cwd && typeof obj.cwd === 'string' && obj.cwd.trim()) {
        hints.cwd = obj.cwd.trim();
      }
      if (Array.isArray(obj.workspaceUris) && obj.workspaceUris.length > 0 && !hints.workspaceUris) {
        hints.workspaceUris = obj.workspaceUris.filter((u) => typeof u === 'string' && u.trim());
      }
      for (const [k, v] of Object.entries(obj)) {
        if (k.startsWith('com.google.antigravity/') && v && typeof v === 'object') {
          checkObj(v);
        }
      }
    };
    checkObj(ctx);
    try {
      const sp = new URLSearchParams(window.location.search);
      if (!hints.conversationId) {
        const qConv = sp.get('conversationId') || sp.get('convId');
        if (qConv && qConv.trim()) hints.conversationId = qConv.trim();
      }
      if (!hints.workspacePath) {
        const qWs = sp.get('workspacePath') || sp.get('workspace');
        if (qWs && qWs.trim()) hints.workspacePath = qWs.trim();
      }
    } catch {
      // ignore URL parsing error
    }
    return hints;
  }

  async function openWithDefault(entry) {
    if (!entry || !state.workspaceRoot) return;
    const now = Date.now();
    const prev = state.openingFileAt.get(entry.pathKey) || 0;
    if (now - prev < 600) return;
    state.openingFileAt.set(entry.pathKey, now);
    if (state.openingFileAt.size > 32) {
      for (const [k, ts] of state.openingFileAt) {
        if (now - ts >= 5000) state.openingFileAt.delete(k);
      }
    }
    showToast(t('openingFile', { name: entry.name }), 1400);
    try {
      await callTool('qf_open_default', {
        workspaceRoot: state.workspaceRoot,
        targetPath: entry.absPath,
      });
      showToast(t('openedFile', { name: entry.name }), 1800);
    } catch (err) {
      state.openingFileAt.delete(entry.pathKey);
      showToast(t('openFailed', { msg: err?.message || err }), 2600);
      refreshParentIfEntryMissing(entry, err);
    }
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('copied', { label }));
      return;
    } catch {
      // fallback to server PowerShell UTF-8 Set-Clipboard
    }
    try {
      await callTool('qf_copy_text', { text });
      showToast(t('copied', { label }));
    } catch (err) {
      showToast(t('copyFailed', { msg: err?.message || err }), 2400);
    }
  }

  async function copyFullPaths(entries) {
    const valid = entries.filter(Boolean);
    if (valid.length === 0) return;
    await copyText(
      valid.map((e) => e.absPath).join('\n'),
      valid.length > 1 ? t('fullPathsLabel', { count: valid.length }) : t('fullPathLabel'),
    );
  }

  // Context Menu
  function openContextMenu(x, y, targetKeys, primaryKey) {
    dom.toast.classList.remove('show');
    const lookup = (k) => state.entriesByKey.get(k) || state.selected.get(k);
    const keys = targetKeys.filter((k) => Boolean(lookup(k)));
    if (keys.length === 0) return;
    state.menuTargetKeys = keys;
    const entries = keys.map((k) => lookup(k));
    const primary = entries.length === 1 ? entries[0] : ((primaryKey && lookup(primaryKey)) || entries[0]);
    const isMulti = entries.length > 1;
    const allStaged = entries.every((e) => state.staged.has(e.pathKey));

    const menu = dom.ctxMenu;
    menu.innerHTML = '';

    const addItem = ({ label, icon, iconSvg, badge, cls, onClick }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ctx-item' + (cls ? ' ' + cls : '');
      const ic = document.createElement('span');
      ic.className = 'ctx-item-icon';
      if (iconSvg) ic.innerHTML = iconSvg;
      else ic.textContent = icon || '';
      btn.appendChild(ic);
      const lb = document.createElement('span');
      lb.className = 'ctx-item-label';
      lb.textContent = label;
      btn.appendChild(lb);
      if (badge) {
        const bg = document.createElement('span');
        bg.className = 'ctx-item-badge';
        bg.textContent = badge;
        btn.appendChild(bg);
      }
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeContextMenu();
        onClick();
      });
      menu.appendChild(btn);
    };

    const addSep = () => {
      const sep = document.createElement('div');
      sep.className = 'ctx-sep';
      menu.appendChild(sep);
    };

    const svgAt = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><circle cx="8" cy="8" r="5.6" stroke="currentColor" stroke-width="1.25"/><path d="M8 5.4v5.2M5.4 8h5.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
    const svgRemove = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><circle cx="8" cy="8" r="5.6" stroke="currentColor" stroke-width="1.25"/><path d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';
    const svgOpenDefault = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M7 3.2H4.2a1.4 1.4 0 0 0-1.4 1.4v7.2a1.4 1.4 0 0 0 1.4 1.4h7.2a1.4 1.4 0 0 0 1.4-1.4V9" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/><path d="M9.4 2.8h3.8v3.8M13.2 2.8 7.6 8.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const svgFolder = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M1.8 4.2A1.4 1.4 0 0 1 3.2 2.8h3.1l1.4 1.6h5.1a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" stroke="currentColor" stroke-width="1.25"/></svg>';
    const svgCopy = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none"><rect x="5.4" y="5.4" width="8" height="8" rx="1.4" stroke="currentColor" stroke-width="1.25"/><path d="M10.6 5.4V3.8A1.4 1.4 0 0 0 9.2 2.4H3.8a1.4 1.4 0 0 0-1.4 1.4v5.4a1.4 1.4 0 0 0 1.4 1.4h1.6" stroke="currentColor" stroke-width="1.25"/></svg>';

    // Single dynamic toggle: right-clicking an already-added item shows Cancel @ instead of duplicating buttons
    if (allStaged) {
      addItem({
        label: isMulti ? t('ctxCancelAtMany', { count: entries.length }) : t('ctxCancelAt'),
        iconSvg: svgRemove,
        cls: 'danger-hover',
        onClick: () => unstageEntries(entries),
      });
    } else {
      addItem({
        label: isMulti ? t('ctxAtAddMany', { count: entries.length }) : t('ctxAtAdd'),
        iconSvg: svgAt,
        cls: 'primary-item',
        onClick: () => stageEntries(entries),
      });
    }

    addSep();

    if (isMulti) {
      addItem({
        label: t('ctxCopyMany', { count: entries.length }),
        iconSvg: svgCopy,
        onClick: () => copyFullPaths(entries),
      });

      addSep();

      addItem({
        label: t('ctxCancelMulti'),
        iconSvg: svgRemove,
        onClick: () => clearSelection({ exitMultiMode: true }),
      });
    } else {
      addItem({
        label: t('ctxOpenDefault'),
        iconSvg: svgOpenDefault,
        onClick: () => openWithDefault(primary),
      });

      addItem({
        label: t('ctxReveal'),
        iconSvg: svgFolder,
        onClick: () => revealEntry(primary),
      });

      addSep();

      addItem({
        label: t('ctxCopy'),
        iconSvg: svgCopy,
        onClick: () => copyFullPaths([primary]),
      });
    }

    // Smart viewport clamping
    menu.style.visibility = 'hidden';
    menu.classList.add('open');
    menu.style.left = '0px';
    menu.style.top = '0px';

    const rect = menu.getBoundingClientRect();
    const pad = 8;
    const maxLeft = Math.max(pad, window.innerWidth - rect.width - pad);
    const maxTop = Math.max(pad, window.innerHeight - rect.height - pad);
    const left = Math.min(Math.max(pad, x), maxLeft);
    const top = Math.min(Math.max(pad, y), maxTop);

    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.style.visibility = 'visible';
  }

  function closeContextMenu() {
    dom.ctxMenu.classList.remove('open');
    state.menuTargetKeys = [];
    if (hasPendingQuietUpdates()) {
      scheduleDeferredFlush();
    }
  }

  // Workspace menu
  async function removeWorkspaceFromList(ws) {
    if (!ws || !ws.path) return;
    const mySeq = ++state.wsMutateSeq;
    const targetKey = toPathKeyClient(ws.path);
    const wasCurrent = Boolean(state.workspaceRoot && toPathKeyClient(state.workspaceRoot) === targetKey);
    const prevWorkspaces = [...state.workspaces];
    const prevLastHostKey = state.lastHostWorkspaceKey;

    // Optimistic 0ms UI update
    state.workspaceCache.delete(targetKey);
    state.workspaces = state.workspaces.filter((w) => w.path && toPathKeyClient(w.path) !== targetKey);
    if (state.lastHostWorkspaceKey === targetKey) {
      state.lastHostWorkspaceKey = state.workspaces[0]?.path ? toPathKeyClient(state.workspaces[0].path) : null;
    }
    if (!wasCurrent) {
      renderWsMenu();
    }

    try {
      const res = await callTool('qf_remove_workspace', {
        ...extractHostContextHints(),
        path: ws.path,
        knownWorkspace: wasCurrent ? '' : (state.workspaceRoot || ''),
        showHidden: state.showHidden,
      });
      if (mySeq !== state.wsMutateSeq) return;
      if (Array.isArray(res.workspaces)) {
        state.workspaces = res.workspaces;
      }
      state.lastRegistryUpdatedAt = Math.max(state.lastRegistryUpdatedAt, Number(res.registryUpdatedAt) || 0);
      state.conversationMapped = res.conversationMapped !== false;
      if (prevLastHostKey === targetKey) {
        state.lastHostWorkspaceKey = res.activeWorkspace ? toPathKeyClient(res.activeWorkspace) : null;
      }

      if (wasCurrent) {
        closeWsMenu();
        state.manualPinned = false;
        const nextWs = res.activeWorkspace || (state.workspaces[0]?.path ?? null);
        await loadWorkspace(nextWs, {
          forceRefresh: true,
          clearSearch: true,
          preloadedRootListing: res.rootListing || null,
        });
      } else if (dom.wsMenu.classList.contains('open')) {
        renderWsMenu();
      }
      showToast(t('removedWs', { name: ws.name }));
    } catch (err) {
      if (mySeq === state.wsMutateSeq) {
        state.workspaces = prevWorkspaces;
        state.lastHostWorkspaceKey = prevLastHostKey;
        if (dom.wsMenu.classList.contains('open')) renderWsMenu();
        showToast(t('removeWsFailed', { msg: err?.message || err }), 2400);
      }
    }
  }

  function renderWsMenu() {
    dom.wsMenuList.innerHTML = '';
    if (state.currentConversationId && !state.conversationMapped) {
      const hint = document.createElement('div');
      hint.style.cssText = 'padding:6px 8px;margin-bottom:4px;border-radius:6px;background:var(--qf-bg-info);color:var(--qf-fg-info);font-size:11px;line-height:1.4;';
      hint.textContent = t('unmappedHint');
      dom.wsMenuList.appendChild(hint);
    }
    if (
      state.manualPinned &&
      state.lastHostWorkspaceKey &&
      state.workspaceRoot &&
      state.lastHostWorkspaceKey !== toPathKeyClient(state.workspaceRoot)
    ) {
      const hostWs = state.workspaces.find((w) => w.path && toPathKeyClient(w.path) === state.lastHostWorkspaceKey);
      if (hostWs) {
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'ctx-item primary-item';
        backBtn.style.marginBottom = '3px';
        const lb = document.createElement('span');
        lb.className = 'ctx-item-label';
        lb.textContent = t('backToChatWs', { name: hostWs.name });
        backBtn.appendChild(lb);
        backBtn.addEventListener('click', () => {
          closeWsMenu();
          state.wsMutateSeq++;
          state.manualPinned = false;
          loadWorkspace(hostWs.path, { forceRefresh: false, clearSearch: true });
        });
        dom.wsMenuList.appendChild(backBtn);
        const sep = document.createElement('div');
        sep.className = 'ctx-sep';
        dom.wsMenuList.appendChild(sep);
      }
    }
    for (const ws of state.workspaces) {
      const row = document.createElement('div');
      row.className = 'ws-opt-row' + (state.workspaceRoot && toPathKeyClient(ws.path) === toPathKeyClient(state.workspaceRoot) ? ' active' : '');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ws-opt';
      const n = document.createElement('div');
      n.className = 'ws-opt-name';
      n.textContent = ws.name;
      const p = document.createElement('div');
      p.className = 'ws-opt-path';
      p.textContent = ws.path;
      btn.appendChild(n);
      btn.appendChild(p);
      btn.addEventListener('click', async () => {
        closeWsMenu();
        state.wsMutateSeq++;
        const wsKey = toPathKeyClient(ws.path);
        const isHostWs = Boolean(state.lastHostWorkspaceKey && wsKey === state.lastHostWorkspaceKey);
        if (!state.conversationMapped && state.currentConversationId) {
          try {
            const res = await callTool('qf_select_workspace', {
              ...extractHostContextHints(),
              path: ws.path,
              showHidden: state.showHidden,
            });
            if (res.boundConversation) {
              state.conversationMapped = true;
              state.manualPinned = false;
              state.lastHostWorkspaceKey = wsKey;
              await loadWorkspace(ws.path, {
                forceRefresh: true,
                clearSearch: true,
                preloadedRootListing: res.rootListing || null,
              });
              showToast(t('boundWs', { name: ws.name }));
              return;
            }
          } catch (err) {
            showToast(t('bindWsFailed', { msg: err?.message || err }), 2400);
          }
        }
        state.manualPinned = !isHostWs;
        if (state.workspaceRoot && toPathKeyClient(state.workspaceRoot) === wsKey) {
          refreshAllExpanded({ quiet: true });
        } else {
          loadWorkspace(ws.path, { forceRefresh: false, clearSearch: true });
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ws-opt-del';
      delBtn.textContent = '×';
      delBtn.title = t('removeWsTitle');
      delBtn.setAttribute('aria-label', t('removeWsAria'));
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeWorkspaceFromList(ws);
      });

      row.appendChild(btn);
      row.appendChild(delBtn);
      dom.wsMenuList.appendChild(row);
    }
    if (state.workspaces.length === 0) {
      const empty = document.createElement('div');
      empty.style.padding = '8px';
      empty.style.fontSize = '11.5px';
      empty.style.color = 'var(--qf-fg-3)';
      empty.textContent = t('noRecordedWs');
      dom.wsMenuList.appendChild(empty);
    }
  }

  function toggleWsMenu() {
    closeContextMenu();
    if (dom.wsMenu.classList.contains('open')) {
      closeWsMenu();
      return;
    }
    renderWsMenu();
    state.paneWasHidden = false;
    state.wsMenuOpenedAt = Date.now();
    dom.wsAddBox.classList.remove('open');
    dom.wsMenu.classList.add('open');
  }

  function closeWsMenu() {
    dom.wsMenu.classList.remove('open');
    dom.wsAddBox.classList.remove('open');
  }

  async function triggerFolderPicker() {
    closeWsMenu();
    try {
      const res = await callTool('qf_open_folder_picker', {
        ...extractHostContextHints(),
        initialPath: state.workspaceRoot || '',
        showHidden: state.showHidden,
        locale: state.lang,
      });
      if (res.unsupported) {
        showToast(t('pickerUnsupported'), 2800);
        return;
      }
      if (!res.cancelled && res.path) {
        state.wsMutateSeq++;
        const pickedKey = toPathKeyClient(res.path);
        if (res.boundConversation) {
          state.conversationMapped = true;
          state.manualPinned = false;
          state.lastHostWorkspaceKey = pickedKey;
        } else {
          state.manualPinned = !(state.lastHostWorkspaceKey && pickedKey === state.lastHostWorkspaceKey);
        }
        if (res.workspace && !state.workspaces.some((w) => w.pathKey === res.workspace.pathKey)) {
          state.workspaces.unshift(res.workspace);
        }
        await loadWorkspace(res.path, {
          forceRefresh: true,
          clearSearch: true,
          preloadedRootListing: res.rootListing || null,
        });
        showToast(res.boundConversation ? t('boundAndSwitched', { name: res.workspace?.name || res.path }) : t('switchedWs', { name: res.workspace?.name || res.path }));
      }
    } catch (err) {
      showToast(t('pickerFailed', { msg: err?.message || err }), 2600);
    }
  }

  async function submitManualWorkspace() {
    const raw = dom.wsAddInput.value.trim();
    if (!raw || dom.wsAddConfirm.disabled) return;
    dom.wsAddConfirm.disabled = true;
    try {
      const res = await callTool('qf_add_workspace', {
        ...extractHostContextHints(),
        path: raw,
        showHidden: state.showHidden,
      });
      if (res.workspace) {
        state.wsMutateSeq++;
        const addedKey = toPathKeyClient(res.workspace.path);
        if (res.boundConversation) {
          state.conversationMapped = true;
          state.manualPinned = false;
          state.lastHostWorkspaceKey = addedKey;
        } else {
          state.manualPinned = !(state.lastHostWorkspaceKey && addedKey === state.lastHostWorkspaceKey);
        }
        if (!state.workspaces.some((w) => w.pathKey === res.workspace.pathKey)) {
          state.workspaces.unshift(res.workspace);
        }
        dom.wsAddInput.value = '';
        closeWsMenu();
        await loadWorkspace(res.workspace.path, {
          forceRefresh: true,
          clearSearch: true,
          preloadedRootListing: res.rootListing || null,
        });
        showToast(res.boundConversation ? t('boundAndAdded', { name: res.workspace.name }) : t('addedWs', { name: res.workspace.name }));
      }
    } catch (err) {
      showToast(t('addWsFailed', { msg: err?.message || err }), 2600);
    } finally {
      dom.wsAddConfirm.disabled = false;
    }
  }

  // Search
  let searchDebounce = null;
  async function runSearch(query, { quiet = false } = {}) {
    const trimmed = query.trim();
    const mySeq = ++state.searchSeq;
    const wsSeq = state.workspaceSeq;
    const reqShowHidden = state.showHidden;
    if (!trimmed) {
      state.searchWatchSigs.clear();
      state.pendingQuietSearchUpdate = null;
      state.searchResults = null;
      state.searchTruncated = false;
      renderTree({ resetScroll: true });
      if (state.workspaceRoot && state.rootLoadedOnce) {
        triggerImmediateSync({ checkDirs: true, activeSignal: false });
      }
      return;
    }
    if (!state.workspaceRoot) return;
    if (!quiet) {
      dom.footerLeft.textContent = t('searching');
    }
    try {
      const data = await callTool('qf_search_files', {
        workspaceRoot: state.workspaceRoot,
        query: trimmed,
        showHidden: reqShowHidden,
        maxResults: 250,
      });
      if (mySeq !== state.searchSeq || wsSeq !== state.workspaceSeq || reqShowHidden !== state.showHidden) return;
      const nextEntries = Array.isArray(data.entries) ? data.entries : [];
      const nextTrunc = Boolean(data.truncated);
      if (quiet) {
        const prevEntries = Array.isArray(state.searchResults) ? state.searchResults : [];
        const prevSig = entriesSignature(prevEntries, prevEntries.length, state.searchTruncated);
        const nextSig = entriesSignature(nextEntries, nextEntries.length, nextTrunc);
        if (prevSig === nextSig) return;
        if (isTreeInteractionFrozen()) {
          state.pendingQuietSearchUpdate = {
            wsSeq,
            searchSeq: mySeq,
            showHidden: reqShowHidden,
            entries: nextEntries,
            truncated: nextTrunc,
          };
          scheduleDeferredFlush();
          return;
        }
      }
      state.pendingQuietSearchUpdate = null;
      state.searchResults = nextEntries;
      state.searchTruncated = nextTrunc;
      renderTree({ resetScroll: !quiet });
    } catch (err) {
      if (mySeq !== state.searchSeq || wsSeq !== state.workspaceSeq || reqShowHidden !== state.showHidden) return;
      showToast(t('searchFailed', { msg: err?.message || err }), 2400);
    }
  }

  function collectWatchedDirsForPoll() {
    if (!state.workspaceRoot || !state.rootLoadedOnce) return null;
    const seen = new Set();
    const watchedDirs = [];
    const knownDirSigs = {};
    const inSearch = Boolean(state.searchQuery.trim());

    const pushWatch = (absPath) => {
      if (watchedDirs.length >= MAX_WATCHED_DIRS) return;
      if (typeof absPath !== 'string' || !absPath.trim()) return;
      const k = toPathKeyClient(absPath);
      if (!k || seen.has(k)) return;
      seen.add(k);
      watchedDirs.push(absPath);
      const known = inSearch
        ? (state.searchWatchSigs.get(k) ?? state.dirSigs.get(k))
        : (state.pendingQuietDirUpdates.get(k)?.dirSig ?? state.dirSigs.get(k) ?? (state.dirErrors.has(k) ? '__ERROR__' : undefined));
      if (typeof known === 'string') {
        knownDirSigs[k] = known;
      }
    };

    pushWatch(state.workspaceRoot);
    if (inSearch) {
      const results = Array.isArray(state.searchResults) ? state.searchResults : [];
      for (let i = 0; i < results.length && watchedDirs.length < MAX_WATCHED_DIRS; i++) {
        const entry = results[i];
        if (!entry || !entry.absPath) continue;
        const parentAbs = getParentAbsPath(entry.absPath);
        if (parentAbs) pushWatch(parentAbs);
        if (entry.isDir && watchedDirs.length < MAX_WATCHED_DIRS) {
          pushWatch(entry.absPath);
        }
      }
    }
    for (const expKey of state.expanded) {
      if (watchedDirs.length >= MAX_WATCHED_DIRS) break;
      const entry = state.entriesByKey.get(expKey);
      if (entry && entry.isDir && entry.absPath) {
        pushWatch(entry.absPath);
      }
    }

    return {
      watchWorkspaceRoot: state.workspaceRoot,
      watchedDirs,
      knownDirSigs,
    };
  }

  async function fetchContextAndSync({ refreshFiles = false, activeSignal = false, checkDirs = false } = {}) {
    if (state.syncInFlight) return;
    state.syncInFlight = true;
    state.inFlightActiveSignal = Boolean(activeSignal);
    try {
      const hints = extractHostContextHints();
      const reqShowHidden = state.showHidden;
      const reqArgs = {
        ...hints,
        showHidden: reqShowHidden,
        activeSignal: Boolean(activeSignal),
        hideCount: state.hideCount,
        ioRootInt: state.ioRootIntersecting,
        manualPinned: state.manualPinned,
        knownConvId: state.currentConversationId || '',
        knownHostWorkspace: state.lastHostWorkspaceKey || '',
      };
      if (state.lastConvSwitchEpoch !== null) reqArgs.knownEpoch = state.lastConvSwitchEpoch;
      if (state.workspaceRoot) reqArgs.knownWorkspace = state.workspaceRoot;
      const reqWatchWsSeq = state.workspaceSeq;
      const reqWatchRootKey = state.workspaceRoot ? toPathKeyClient(state.workspaceRoot) : null;
      const reqWatchInSearch = Boolean(state.searchQuery.trim());
      const wantDirWatch = Boolean(
        state.workspaceRoot &&
        state.rootLoadedOnce &&
        (checkDirs || Date.now() - state.lastDirWatchAt >= DIR_WATCH_INTERVAL_MS),
      );
      if (wantDirWatch) {
        const watchPayload = collectWatchedDirsForPoll();
        if (watchPayload) {
          reqArgs.watchWorkspaceRoot = watchPayload.watchWorkspaceRoot;
          reqArgs.watchedDirs = watchPayload.watchedDirs;
          reqArgs.knownDirSigs = watchPayload.knownDirSigs;
        }
      }
      const reqWsMutateSeq = state.wsMutateSeq;
      const ctx = await callTool('qf_get_context', reqArgs);
      if (reqWsMutateSeq !== state.wsMutateSeq) return;
      const list = Array.isArray(ctx.workspaces) ? ctx.workspaces : [];
      const prevWsSig = state.workspaces.map((w) => w.pathKey || w.path).join('|');
      const nextWsSig = list.map((w) => w.pathKey || w.path).join('|');
      state.workspaces = list;
      if (prevWsSig !== nextWsSig && dom.wsMenu.classList.contains('open')) {
        renderWsMenu();
      }
      const incoming = ctx.activeWorkspace || null;
      const incomingKey = incoming ? toPathKeyClient(incoming) : null;
      const incomingConvId = ctx.currentConversationId || null;
      const incomingEpoch = Number.isFinite(ctx.convSwitchEpoch) ? ctx.convSwitchEpoch : null;
      const incomingPromptSeq = Number.isFinite(ctx.convPromptSeq) ? ctx.convPromptSeq : null;
      const incomingPromptAt = Number.isFinite(ctx.convLastPromptAt) ? ctx.convLastPromptAt : 0;
      const incomingRegConvId =
        typeof ctx.lastConversationId === 'string' && ctx.lastConversationId.trim()
          ? ctx.lastConversationId.trim()
          : null;
      const preloadedRootListing = reqShowHidden === state.showHidden ? (ctx.rootListing || null) : null;
      const prevConvId = state.currentConversationId;
      const convSwitched = Boolean(
        incomingConvId &&
        prevConvId &&
        incomingConvId !== prevConvId,
      );
      if (incomingConvId) state.currentConversationId = incomingConvId;
      state.conversationMapped = ctx.conversationMapped !== false;

      const regUpdatedAt = Number(ctx.registryUpdatedAt) || 0;
      state.lastRegistryUpdatedAt = Math.max(state.lastRegistryUpdatedAt, regUpdatedAt);
      const wasBootstrapping = state.bootstrapping;
      state.bootstrapping = false;

      if (!state.workspaceRoot) {
        state.lastHostWorkspaceKey = incomingKey;
        state.lastConvSwitchEpoch = incomingEpoch;
        if (incomingRegConvId) state.lastRegistryConvId = incomingRegConvId;
        if (incomingPromptSeq !== null) {
          syncPromptTurnClear(incomingConvId || state.currentConversationId, incomingPromptSeq, incomingPromptAt);
        }
        if (incoming) {
          await loadWorkspace(incoming, { forceRefresh: true, preloadedRootListing });
        } else if (wasBootstrapping || convSwitched) {
          if (convSwitched) {
            closeContextMenu();
            closeWsMenu();
          }
          renderTree();
        }
        return;
      }

      const currentKey = toPathKeyClient(state.workspaceRoot);
      const wsChanged = Boolean(incoming && incomingKey !== currentKey);

      if (convSwitched) {
        if (incomingEpoch !== null) state.lastConvSwitchEpoch = incomingEpoch;
        if (incomingRegConvId) state.lastRegistryConvId = incomingRegConvId;
        // Isolate staged pills per conversation while restoring prior conversation's pills on return
        switchConversationStaged(prevConvId, incomingConvId);
        if (incomingPromptSeq !== null) {
          syncPromptTurnClear(incomingConvId, incomingPromptSeq, incomingPromptAt);
        }
        state.multiSelectMode = false;
        state.explicitMultiSession = false;
        state.selected.clear();
        state.anchorKey = null;
        state.focusKey = null;
        state.manualPinned = false;
        state.lastHostWorkspaceKey = incomingKey;
        clearLocateFlash();
        closeContextMenu();
        closeWsMenu();
        clearTimeout(toastTimer);
        dom.toast.classList.remove('show');
        if (wsChanged) {
          await loadWorkspace(incoming, { forceRefresh: true, clearSearch: true, preloadedRootListing });
        } else {
          clearTimeout(searchDebounce);
          state.searchSeq++;
          if (state.searchQuery.trim()) {
            state.searchQuery = '';
            state.searchResults = null;
            state.searchTruncated = false;
            dom.searchInput.value = '';
            dom.searchClear.classList.remove('visible');
            renderTree({ resetScroll: true });
          } else {
            syncRowStates();
          }
        }
        return;
      }

      if (incomingPromptSeq !== null) {
        syncPromptTurnClear(incomingConvId || state.currentConversationId, incomingPromptSeq, incomingPromptAt);
      }

      const hostWsChanged = Boolean(incomingKey && incomingKey !== state.lastHostWorkspaceKey);
      const epochSwitched = Boolean(
        incomingEpoch !== null &&
        state.lastConvSwitchEpoch !== null &&
        incomingEpoch !== state.lastConvSwitchEpoch,
      );
      const regConvSwitched = Boolean(
        incomingRegConvId &&
        state.lastRegistryConvId &&
        incomingRegConvId !== state.lastRegistryConvId &&
        incomingRegConvId !== state.currentConversationId,
      );
      const externalSwitch = epochSwitched || regConvSwitched;
      if (incomingEpoch !== null) state.lastConvSwitchEpoch = incomingEpoch;
      if (incomingRegConvId) state.lastRegistryConvId = incomingRegConvId;

      if (hostWsChanged || externalSwitch) {
        state.manualPinned = false;
        closeContextMenu();
        if (Date.now() - state.wsMenuOpenedAt > 400) {
          closeWsMenu();
        }
      }
      if (wsChanged && (!state.manualPinned || hostWsChanged || externalSwitch)) {
        state.lastHostWorkspaceKey = incomingKey;
        state.manualPinned = false;
        closeContextMenu();
        closeWsMenu();
        await loadWorkspace(incoming, { forceRefresh: true, clearSearch: true, preloadedRootListing });
        return;
      }

      if (incomingKey) {
        state.lastHostWorkspaceKey = incomingKey;
      }

      if (
        ctx.dirWatch &&
        typeof ctx.dirWatch === 'object' &&
        reqWatchWsSeq === state.workspaceSeq &&
        reqShowHidden === state.showHidden &&
        reqWatchRootKey === currentKey
      ) {
        state.lastDirWatchAt = Date.now();
        const serverSigs = ctx.dirWatch.dirSigs && typeof ctx.dirWatch.dirSigs === 'object'
          ? ctx.dirWatch.dirSigs
          : {};
        const changedDirs = Array.isArray(ctx.dirWatch.changedDirs) ? ctx.dirWatch.changedDirs : [];
        if (reqWatchInSearch && state.searchQuery.trim()) {
          for (const [k, sig] of Object.entries(serverSigs)) {
            if (typeof sig === 'string') state.searchWatchSigs.set(k, sig);
          }
          if (changedDirs.length > 0) {
            await runSearch(state.searchQuery, { quiet: true });
          }
        } else if (!state.searchQuery.trim()) {
          const changedKeySet = new Set(changedDirs.map((c) => c && c.dirKey).filter(Boolean));
          for (const [k, sig] of Object.entries(serverSigs)) {
            if (
              typeof sig === 'string' &&
              !changedKeySet.has(k) &&
              !state.pendingQuietDirUpdates.has(k) &&
              !state.dirSigs.has(k) &&
              state.dirEntries.has(k)
            ) {
              state.dirSigs.set(k, sig);
            }
          }
          if (changedDirs.length > 0) {
            const seenReload = new Set();
            const dirsToReload = [];
            const addReload = (absPath) => {
              if (typeof absPath !== 'string' || !absPath.trim()) return;
              const k = toPathKeyClient(absPath);
              if (!k || seenReload.has(k)) return;
              seenReload.add(k);
              dirsToReload.push(absPath);
            };
            for (const c of changedDirs) {
              if (!c || !c.dirPath) continue;
              addReload(c.dirPath);
              if (c.missing && c.dirKey !== currentKey) {
                const parentAbs = getParentAbsPath(c.dirPath);
                if (parentAbs) {
                  const parentKey = toPathKeyClient(parentAbs);
                  if (parentKey === currentKey || isDescendantKey(parentKey, currentKey)) {
                    addReload(parentAbs);
                  }
                }
              }
            }
            if (dirsToReload.length > 0) {
              await Promise.all(dirsToReload.map((d) => loadDir(d, { quiet: true, wsSeq: reqWatchWsSeq })));
            }
          }
        }
      }

      // Explicit full refresh (throttled >3s)
      if (refreshFiles && Date.now() - state.lastFullRefreshAt > 3000) {
        await refreshAllExpanded({ quiet: true });
      }
    } catch {
      // ignore transient abort during conversation switching
    } finally {
      state.syncInFlight = false;
      state.inFlightActiveSignal = false;
      state.lastSyncCompletedAt = Date.now();
      if (state.bootstrapping && !state.workspaceRoot) {
        state.bootstrapping = false;
        renderTree();
      }
      if (state.pendingSyncQueued) {
        const queuedRefresh = state.pendingRefreshFiles;
        const queuedActive = state.pendingActiveSignal;
        const queuedCheckDirs = state.pendingCheckDirs;
        state.pendingSyncQueued = false;
        state.pendingRefreshFiles = false;
        state.pendingActiveSignal = false;
        state.pendingCheckDirs = false;
        triggerImmediateSync({ refreshFiles: queuedRefresh, activeSignal: queuedActive, checkDirs: queuedCheckDirs });
      }
    }
  }

  // Event bindings
  dom.wsTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleWsMenu();
  });
  dom.wsPickBtn.addEventListener('click', () => triggerFolderPicker());
  dom.wsManualToggle.addEventListener('click', () => {
    dom.wsAddBox.classList.toggle('open');
    if (dom.wsAddBox.classList.contains('open')) dom.wsAddInput.focus();
  });
  dom.wsAddConfirm.addEventListener('click', () => submitManualWorkspace());
  dom.wsAddInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitManualWorkspace(); }
    if (e.key === 'Escape') { e.stopPropagation(); closeWsMenu(); }
  });
  dom.btnMultiSelect.addEventListener('click', () => {
    if (state.multiSelectMode) {
      clearSelection({ exitMultiMode: true });
    } else {
      if (state.selected.size === 1) {
        const onlyEntry = state.selected.values().next().value;
        if (onlyEntry && onlyEntry.isDir) {
          state.selected.clear();
          state.anchorKey = null;
        }
      }
      state.multiSelectMode = true;
      syncRowStates();
    }
  });
  dom.selAllBtn.addEventListener('click', () => {
    if (state.selectableCount === 0) return;
    if (isAllVisibleLeafsSelected()) {
      if (state.multiSelectMode) {
        clearLocateFlash();
        state.selected.clear();
        state.anchorKey = null;
        state.explicitMultiSession = false;
        syncRowStates();
      } else {
        clearSelection({ exitMultiMode: true });
      }
    } else {
      selectAllVisible();
    }
  });
  dom.selAtBtn.addEventListener('click', () => {
    const entries = getSelectedEntriesInOrder();
    if (entries.length === 0) return;
    if (entries.every((e) => state.staged.has(e.pathKey))) unstageEntries(entries);
    else stageEntries(entries);
  });
  dom.selCancelBtn.addEventListener('click', () => clearSelection({ exitMultiMode: true }));
  dom.btnCollapseAll.addEventListener('click', () => {
    if (state.expanded.size === 0) return;
    clearLocateFlash();
    state.expanded.clear();
    pruneHiddenSingleSelectionIfNormal();
    renderTree({ resetScroll: true });
  });
  dom.btnOpenFolder.addEventListener('click', () => triggerFolderPicker());
  dom.btnRefresh.addEventListener('click', async () => {
    if (!state.workspaceRoot) {
      fetchContextAndSync({ refreshFiles: true, activeSignal: true });
      return;
    }
    await refreshAllExpanded({ quiet: false });
    showToast(t('refreshed'));
  });
  dom.btnHidden.addEventListener('click', () => {
    state.showHidden = !state.showHidden;
    state.workspaceCache.clear();
    state.dirLoadedAt.clear();
    state.dirSigs.clear();
    state.searchWatchSigs.clear();
    clearPendingQuietUpdates();
    const rootKey = state.workspaceRoot ? toPathKeyClient(state.workspaceRoot) : null;
    const inSearch = Boolean(state.searchQuery.trim());
    if (inSearch) {
      state.dirEntries.clear();
      state.dirTotals.clear();
      state.dirErrors.clear();
      state.rootLoadedOnce = false;
    } else {
      const visibleExpKeys = new Set();
      for (const expKey of state.expanded) {
        if (state.entriesByKey.has(expKey)) visibleExpKeys.add(expKey);
      }
      for (const k of [...state.expanded]) {
        if (!visibleExpKeys.has(k)) state.expanded.delete(k);
      }
      for (const k of [...state.dirEntries.keys()]) {
        if (k !== rootKey && !visibleExpKeys.has(k)) state.dirEntries.delete(k);
      }
      for (const k of [...state.dirTotals.keys()]) {
        if (k !== rootKey && !visibleExpKeys.has(k)) state.dirTotals.delete(k);
      }
      for (const k of [...state.dirErrors.keys()]) {
        if (k !== rootKey && !visibleExpKeys.has(k)) state.dirErrors.delete(k);
      }
    }
    renderHeader();
    refreshAllExpanded({ quiet: false });
    if (inSearch && state.workspaceRoot) {
      loadDir(state.workspaceRoot, { quiet: true, skipRender: true });
    }
  });
  dom.stagedClearBtn.addEventListener('click', () => clearAllStaged());

  dom.searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    state.searchQuery = val;
    dom.searchClear.classList.toggle('visible', val.length > 0);
    clearTimeout(searchDebounce);
    if (!val.trim()) {
      runSearch('');
      return;
    }
    searchDebounce = setTimeout(() => runSearch(val), 60);
  });
  dom.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      dom.searchInput.value = '';
      state.searchQuery = '';
      dom.searchClear.classList.remove('visible');
      clearTimeout(searchDebounce);
      runSearch('');
      dom.tree.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(searchDebounce);
      runSearch(dom.searchInput.value);
    } else if (e.key === 'ArrowDown' && state.flatRows.length > 0) {
      e.preventDefault();
      dom.tree.focus();
      const first = getVisibleSelectableRows()[0];
      if (first) {
        if (isMultiVisualActive()) {
          clearLocateFlash();
          state.focusKey = first.entry.pathKey;
          syncRowStates();
        } else {
          selectOnly(first.entry.pathKey);
        }
        scrollKeyIntoView(first.entry.pathKey);
      }
    }
  });
  dom.searchClear.addEventListener('click', () => {
    clearTimeout(searchDebounce);
    dom.searchInput.value = '';
    state.searchQuery = '';
    dom.searchClear.classList.remove('visible');
    runSearch('');
    dom.searchInput.focus();
  });

  // Tree delegated event handlers & prevent Shift-click browser text selection
  dom.tree.addEventListener('pointerdown', (e) => {
    if (e.button === 0 || e.button === 2) {
      state.treePointerDown = true;
      state.treeFreezeUntil = Math.max(state.treeFreezeUntil, Date.now() + TREE_INTERACTION_GRACE_MS);
    }
  });
  window.addEventListener('pointerup', () => {
    if (state.treePointerDown) {
      state.treePointerDown = false;
      state.treeFreezeUntil = Math.max(state.treeFreezeUntil, Date.now() + TREE_INTERACTION_GRACE_MS);
      if (hasPendingQuietUpdates()) scheduleDeferredFlush();
    }
  });
  window.addEventListener('pointercancel', () => {
    if (state.treePointerDown) {
      state.treePointerDown = false;
      state.treeFreezeUntil = Math.max(state.treeFreezeUntil, Date.now() + TREE_INTERACTION_GRACE_MS);
      if (hasPendingQuietUpdates()) scheduleDeferredFlush();
    }
  });
  dom.tree.addEventListener('mousedown', (e) => {
    if (e.shiftKey) {
      e.preventDefault();
      dom.tree.focus({ preventScroll: true });
    }
  });
  dom.tree.addEventListener('click', (e) => {
    const menuWasOpen = dom.ctxMenu.classList.contains('open') || dom.wsMenu.classList.contains('open');
    if (menuWasOpen) {
      closeContextMenu();
      closeWsMenu();
      return;
    }
    if (e.target === dom.tree || e.target === state.viewportEl) {
      if (state.selected.size > 0 || state.multiSelectMode || state.explicitMultiSession) {
        clearSelection({ exitMultiMode: true });
      }
      return;
    }
    const rowEl = e.target.closest('.tree-row[data-key]');
    if (!rowEl) return;
    const entry = state.entriesByKey.get(rowEl.dataset.key);
    if (!entry) return;
    if (e.target.closest('.row-chevron.clickable') && entry.isDir) {
      toggleDir(entry);
      return;
    }
    if (e.target.closest('.row-check')) {
      if (e.shiftKey) {
        handleRangeSelect(entry.pathKey, { additive: true });
      } else {
        toggleEntrySelection(entry, { explicitMulti: true });
      }
      return;
    }
    handleRowClick(e, entry, rowEl.dataset.kind || 'tree');
  });
  dom.tree.addEventListener('dblclick', (e) => {
    if (e.target.closest('.row-chevron.clickable') || e.target.closest('.row-check')) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || state.multiSelectMode) return;
    const rowEl = e.target.closest('.tree-row[data-key]');
    if (!rowEl) return;
    const entry = state.entriesByKey.get(rowEl.dataset.key);
    if (!entry) return;
    if (entry.isDir) {
      if (rowEl.dataset.kind === 'search') {
        state.lastSearchDirJump = { key: entry.pathKey, at: Date.now() };
        locateEntryInTree(entry, { forceTree: true, expandTargetDir: true });
      }
      return;
    }
    openWithDefault(entry);
  });
  dom.tree.addEventListener('contextmenu', (e) => {
    const rowEl = e.target.closest('.tree-row[data-key]');
    if (!rowEl) return;
    const entry = state.entriesByKey.get(rowEl.dataset.key);
    if (!entry) return;
    e.preventDefault();
    e.stopPropagation();
    closeWsMenu();
    const multiVisual = isMultiVisualActive();
    const keepExisting =
      (multiVisual ? isEffectivelySelected(entry) : state.selected.has(entry.pathKey)) ||
      (multiVisual && entry.isDir && getFolderSelectionState(entry.pathKey) !== 'none');
    let targetKeys;
    if (keepExisting) {
      const orderedKeys = getSelectedEntriesInOrder().map((x) => x.pathKey);
      targetKeys = orderedKeys.length > 0 ? orderedKeys : [entry.pathKey];
    } else if (multiVisual) {
      // Do NOT mutate existing checked items when right-clicking an unchecked row in multi-select mode
      targetKeys = [entry.pathKey];
    } else {
      selectOnly(entry);
      targetKeys = [entry.pathKey];
    }
    openContextMenu(e.clientX, e.clientY, targetKeys, entry.pathKey);
  });

  // Keyboard navigation in tree (O(1) row lookup via rowIndexByKey)
  dom.tree.addEventListener('keydown', (e) => {
    if (state.selectableCount === 0 || state.flatRows.length === 0) return;
    const rows = state.flatRows;
    const curKey = state.focusKey || state.anchorKey || state.selected.keys().next().value;
    const curRowIdx = curKey && state.rowIndexByKey.has(curKey) ? state.rowIndexByKey.get(curKey) : -1;
    const curRow = curRowIdx !== -1 ? rows[curRowIdx] : null;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      let nextRowIdx = -1;
      if (e.key === 'ArrowDown') {
        if (curRowIdx === -1) {
          for (let i = 0; i < rows.length; i++) {
            if (rows[i].entry) { nextRowIdx = i; break; }
          }
        } else {
          for (let i = curRowIdx + 1; i < rows.length; i++) {
            if (rows[i].entry) { nextRowIdx = i; break; }
          }
          if (nextRowIdx === -1 && curRow?.entry) nextRowIdx = curRowIdx;
        }
      } else {
        if (curRowIdx === -1) {
          for (let i = rows.length - 1; i >= 0; i--) {
            if (rows[i].entry) { nextRowIdx = i; break; }
          }
        } else {
          for (let i = curRowIdx - 1; i >= 0; i--) {
            if (rows[i].entry) { nextRowIdx = i; break; }
          }
          if (nextRowIdx === -1 && curRow?.entry) nextRowIdx = curRowIdx;
        }
      }
      if (nextRowIdx === -1) return;
      const nextKey = rows[nextRowIdx].entry.pathKey;
      if (e.shiftKey) {
        handleRangeSelect(nextKey, { additive: false });
      } else if (state.multiSelectMode) {
        clearLocateFlash();
        state.focusKey = nextKey;
        syncRowStates();
      } else {
        selectOnly(nextKey);
      }
      scrollKeyIntoView(nextKey);
    } else if (e.key === 'ArrowRight' && curRow && curRow.entry) {
      e.preventDefault();
      if (curRow.kind === 'tree' && curRow.entry.isDir && !state.expanded.has(curRow.entry.pathKey)) {
        toggleDir(curRow.entry);
      }
    } else if (e.key === 'ArrowLeft' && curRow && curRow.entry) {
      e.preventDefault();
      if (curRow.kind !== 'tree') return;
      const entry = curRow.entry;
      if (entry.isDir && state.expanded.has(entry.pathKey)) {
        state.expanded.delete(entry.pathKey);
        pruneHiddenSingleSelectionIfNormal();
        renderTree();
      } else {
        const parentKey = getParentKey(state.workspaceRoot, entry);
        if (parentKey && state.rowIndexByKey.has(parentKey)) {
          if (state.multiSelectMode) {
            clearLocateFlash();
            state.focusKey = parentKey;
            syncRowStates();
          } else {
            selectOnly(parentKey);
          }
          scrollKeyIntoView(parentKey);
        }
      }
    } else if (e.key === 'Enter' && curRow && curRow.entry) {
      e.preventDefault();
      if (curRow.entry.isDir) {
        if (curRow.kind === 'tree') toggleDir(curRow.entry);
        else locateEntryInTree(curRow.entry, { forceTree: true, expandTargetDir: true });
      } else {
        openWithDefault(curRow.entry);
      }
    } else if (e.key === ' ' && curRow && curRow.entry) {
      e.preventDefault();
      const targets = state.selected.size > 0 ? getSelectedEntriesInOrder() : [curRow.entry];
      if (targets.length > 0) {
        if (targets.every((t) => state.staged.has(t.pathKey))) unstageEntries(targets);
        else stageEntries(targets);
      }
    }
  });

  // Dismiss menus & global shortcuts
  document.addEventListener('contextmenu', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea') return;
    e.preventDefault();
    closeContextMenu();
    closeWsMenu();
  });
  document.addEventListener('click', (e) => {
    if (!dom.ctxMenu.contains(e.target)) closeContextMenu();
    if (!dom.wsMenu.contains(e.target) && !dom.wsTrigger.contains(e.target)) closeWsMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dom.ctxMenu.classList.contains('open') || dom.wsMenu.classList.contains('open')) {
        closeContextMenu();
        closeWsMenu();
        return;
      }
      if (state.selected.size > 0 || state.multiSelectMode) {
        clearSelection({ exitMultiMode: true });
      }
      return;
    }
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const isTyping = tag === 'input' || tag === 'textarea';
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a' && !isTyping) {
      if (getAllSelectableLeafRows().length > 0) {
        e.preventDefault();
        selectAllVisible();
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      dom.searchInput.focus();
      dom.searchInput.select();
    } else if (e.key === '/' && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      dom.searchInput.focus();
      dom.searchInput.select();
    }
  });
  let scrollRaf = 0;
  dom.tree.addEventListener('scroll', () => {
    closeContextMenu();
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        renderVisibleWindow();
      });
    }
  }, { passive: true });
  window.addEventListener('blur', () => {
    state.treePointerDown = false;
    state.treeFreezeUntil = 0;
    closeContextMenu();
    closeWsMenu();
    if (hasPendingQuietUpdates()) scheduleDeferredFlush();
  });
  let lastWinW = window.innerWidth;
  let lastWinH = window.innerHeight;
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const moved = Math.abs(w - lastWinW) >= 2 || Math.abs(h - lastWinH) >= 2;
    lastWinW = w;
    lastWinH = h;
    if (moved) {
      closeContextMenu();
      closeWsMenu();
    }
    renderVisibleWindow();
  });

  function isPaneLayoutVisible() {
    if (document.visibilityState !== 'visible') return false;
    if (state.ioRootSeenTrue && !state.ioRootIntersecting) return false;
    const el = document.documentElement;
    return Boolean(el && el.clientWidth > 0 && el.clientHeight > 0);
  }

  function handlePaneHide() {
    if (state.paneSeenVisibleOnce && !state.paneWasHidden) {
      state.paneWasHidden = true;
      state.hideCount++;
    }
    closeContextMenu();
    closeWsMenu();
  }

  function handlePaneShow() {
    state.paneSeenVisibleOnce = true;
    if (state.paneWasHidden) {
      state.paneWasHidden = false;
      closeContextMenu();
      closeWsMenu();
      const wasManual = state.manualPinned;
      state.manualPinned = false;
      if (
        wasManual &&
        state.lastHostWorkspaceKey &&
        state.workspaceRoot &&
        toPathKeyClient(state.workspaceRoot) !== state.lastHostWorkspaceKey
      ) {
        const hostWs = state.workspaces.find(
          (w) => w.path && toPathKeyClient(w.path) === state.lastHostWorkspaceKey,
        );
        if (hostWs) {
          loadWorkspace(hostWs.path, { forceRefresh: false, clearSearch: true });
        }
      }
      triggerImmediateSync({ refreshFiles: false, checkDirs: true, activeSignal: true });
      return true;
    }
    return false;
  }

  // Leading-edge immediate sync on focus / visibility / pointerenter
  function triggerImmediateSync({ refreshFiles = false, activeSignal = false, fromHover = false, checkDirs = false } = {}) {
    if (!isPaneLayoutVisible()) return;
    const now = Date.now();
    if (
      fromHover &&
      !refreshFiles &&
      !(checkDirs && now - state.lastDirWatchAt >= 150) &&
      !state.syncInFlight &&
      now - state.lastSyncCompletedAt < 120
    ) {
      return;
    }
    if (state.syncInFlight) {
      const shouldQueue =
        (activeSignal && !state.inFlightActiveSignal) ||
        (checkDirs && now - state.lastDirWatchAt >= 150) ||
        (refreshFiles && now - state.lastFullRefreshAt > 3000);
      if (shouldQueue) {
        state.pendingSyncQueued = true;
        state.pendingRefreshFiles = state.pendingRefreshFiles || refreshFiles;
        state.pendingActiveSignal = state.pendingActiveSignal || activeSignal;
        state.pendingCheckDirs = state.pendingCheckDirs || checkDirs;
      }
      return;
    }
    if (now - state.lastImmediateSyncAt < 80) {
      state.pendingRefreshFiles = state.pendingRefreshFiles || refreshFiles;
      state.pendingActiveSignal = state.pendingActiveSignal || activeSignal;
      state.pendingCheckDirs = state.pendingCheckDirs || checkDirs;
      if (!state.pendingSyncQueued) {
        state.pendingSyncQueued = true;
        setTimeout(() => {
          if (state.pendingSyncQueued) {
            const rf = state.pendingRefreshFiles;
            const act = state.pendingActiveSignal;
            const cd = state.pendingCheckDirs;
            state.pendingSyncQueued = false;
            state.pendingRefreshFiles = false;
            state.pendingActiveSignal = false;
            state.pendingCheckDirs = false;
            triggerImmediateSync({ refreshFiles: rf, activeSignal: act, checkDirs: cd });
          }
        }, 90);
      }
      return;
    }
    state.lastImmediateSyncAt = now;
    fetchContextAndSync({ refreshFiles, activeSignal, checkDirs });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') {
      handlePaneHide();
    } else if (isPaneLayoutVisible() && !handlePaneShow()) {
      triggerImmediateSync({ refreshFiles: false, checkDirs: true, activeSignal: true });
    }
  });
  if (typeof ResizeObserver === 'function') {
    const paneResizeObs = new ResizeObserver(() => {
      if (!isPaneLayoutVisible()) {
        handlePaneHide();
        return;
      }
      handlePaneShow();
      renderVisibleWindow();
    });
    paneResizeObs.observe(document.documentElement);
  }
  if (typeof IntersectionObserver === 'function') {
    try {
      const ioRoot = new IntersectionObserver(
        (entries) => {
          const last = entries[entries.length - 1];
          if (!last) return;
          const nextInt = Boolean(last.isIntersecting);
          if (nextInt) state.ioRootSeenTrue = true;
          if (nextInt === state.ioRootIntersecting) return;
          state.ioRootIntersecting = nextInt;
          if (!nextInt) {
            if (state.ioRootSeenTrue) handlePaneHide();
          } else {
            handlePaneShow();
            renderVisibleWindow();
          }
        },
        { threshold: 0 },
      );
      ioRoot.observe(document.documentElement);
    } catch {
      // ignore
    }
  }
  window.addEventListener('focus', () => triggerImmediateSync({ refreshFiles: false, checkDirs: true, activeSignal: true }));
  document.addEventListener('pointerenter', (e) => {
    if (e.buttons === 0 && state.treePointerDown) {
      state.treePointerDown = false;
      if (hasPendingQuietUpdates()) scheduleDeferredFlush();
    }
    triggerImmediateSync({ refreshFiles: false, checkDirs: true, activeSignal: true, fromHover: true });
  });

  // Register ALL SEP-1865 handlers BEFORE app.connect()
  app.ontoolinput = () => {};

  app.ontoolresult = (result) => {
    state.gotInitialResult = true;
    state.bootstrapping = false;
    closeContextMenu();
    const data = extractStructured(result);
    if (data && (Array.isArray(data.workspaces) || data.activeWorkspace)) {
      const incomingConv = data.currentConversationId || null;
      const convChanged = Boolean(incomingConv && state.currentConversationId && incomingConv !== state.currentConversationId);
      const active = data.activeWorkspace || null;
      if (convChanged || active) {
        closeWsMenu();
      }
      state.workspaces = Array.isArray(data.workspaces) ? data.workspaces : [];
      state.lastRegistryUpdatedAt = Math.max(state.lastRegistryUpdatedAt, Number(data.registryUpdatedAt) || 0);
      if (Number.isFinite(data.convSwitchEpoch)) {
        state.lastConvSwitchEpoch = data.convSwitchEpoch;
      }
      if (typeof data.lastConversationId === 'string' && data.lastConversationId.trim()) {
        state.lastRegistryConvId = data.lastConversationId.trim();
      }
      if (convChanged) {
        switchConversationStaged(state.currentConversationId, incomingConv);
        state.multiSelectMode = false;
        state.explicitMultiSession = false;
        state.selected.clear();
        state.anchorKey = null;
        state.focusKey = null;
        clearLocateFlash();
      }
      if (incomingConv) state.currentConversationId = incomingConv;
      if (Number.isFinite(data.convPromptSeq)) {
        syncPromptTurnClear(
          incomingConv || state.currentConversationId,
          data.convPromptSeq,
          Number.isFinite(data.convLastPromptAt) ? data.convLastPromptAt : 0,
        );
      }
      state.conversationMapped = data.conversationMapped !== false;
      state.lastHostWorkspaceKey = active ? toPathKeyClient(active) : null;
      state.manualPinned = false;
      loadWorkspace(active, { forceRefresh: true, clearSearch: true, preloadedRootListing: data.rootListing || null });
    } else {
      if (state.workspaceRoot) closeWsMenu();
      fetchContextAndSync({ refreshFiles: false, activeSignal: true });
    }
  };

  app.ontoolcancelled = () => {
    state.loadingRoot = false;
    state.dirLoading.clear();
    renderTree();
  };

  app.onhostcontextchanged = (ctx) => {
    applyContext(ctx);
    triggerImmediateSync({ refreshFiles: false, activeSignal: true });
  };

  // Fast non-overlapping workspace sync poll while aux pane stays visible across conversation switches
  setInterval(() => {
    if (!isPaneLayoutVisible() || state.syncInFlight) return;
    fetchContextAndSync({ refreshFiles: false, activeSignal: false });
  }, 250);

  async function init() {
    applyStaticLocale();
    renderHeader();
    try {
      await app.connect();
      state.hostCaps = app.getHostCapabilities() || {};
      applyContext(app.getHostContext());
      applyStaticLocale();
      renderHeader();
      renderTree();
      if (isPaneLayoutVisible()) state.paneSeenVisibleOnce = true;
    } catch (err) {
      state.bootstrapping = false;
      dom.tree.innerHTML = `<div class="state-box">${esc(t('connectFailed', { msg: err?.message || err }))}</div>`;
      return;
    }

    // Bootstrap guard: never stay stuck if host did not replay tool-result
    setTimeout(() => {
      if (!state.gotInitialResult && !state.workspaceRoot) {
        fetchContextAndSync({ refreshFiles: false, activeSignal: true });
      }
    }, 30);
  }

  init();
})();
