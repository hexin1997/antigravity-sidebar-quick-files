import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  canonicalizeDarwinCase,
  isExistingDirectory,
  isExistingPath,
  isWithinRoot,
  normalizePathForPlatform,
  normalizeWinPath,
} from './workspace.mjs';

const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';
const WIN_POWERSHELL_ABS = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

export function resolvePowerShellExe() {
  if (IS_WIN && fs.existsSync(WIN_POWERSHELL_ABS)) {
    return WIN_POWERSHELL_ABS;
  }
  return 'powershell.exe';
}

export function resolveDarwinExe(absPath, fallback, platform = process.platform) {
  if (platform === 'darwin') {
    if (platform !== process.platform || fs.existsSync(absPath)) {
      return absPath;
    }
  }
  return fallback;
}

export function getDarwinUtf8Env(extra = {}) {
  const existingLang = process.env.LANG || '';
  const lang = /utf-?8/i.test(existingLang) ? existingLang : 'en_US.UTF-8';
  return {
    ...process.env,
    LANG: lang,
    LC_CTYPE: 'UTF-8',
    ...extra,
  };
}

export function encodePowerShellScript(script) {
  return Buffer.from(script, 'utf16le').toString('base64');
}

export function stripClixml(text) {
  if (!text) return '';
  return String(text)
    .replace(/#< CLIXML[\s\S]*?<\/Objs>\s*/gi, '')
    .replace(/#< CLIXML[\s\S]*$/gi, '')
    .trim();
}

/**
 * Pure helper exported for unit testing. Builds the platform command descriptor
 * for revealing/selecting a file in the native file manager without spawning.
 */
export function buildRevealCommand(targetPath, platform = process.platform) {
  const norm = normalizePathForPlatform(targetPath, platform);
  if (!norm) throw new Error('Target path is empty');

  if (platform === 'win32') {
    if (/^[A-Z]:\\$/.test(norm)) {
      return {
        mode: 'explorer-root',
        command: 'explorer.exe',
        args: [norm],
        options: { detached: true, stdio: 'ignore', windowsHide: false },
      };
    }

    if (norm.includes(',')) {
      const psScript = [
        "$ProgressPreference = 'SilentlyContinue'",
        "$ErrorActionPreference = 'Stop'",
        '$p = $env:QF_TARGET_PATH',
        "Add-Type -TypeDefinition @'",
        'using System;',
        'using System.Runtime.InteropServices;',
        'public static class QfShell {',
        '  [DllImport("shell32.dll", CharSet = CharSet.Unicode)]',
        '  public static extern IntPtr ILCreateFromPathW(string pszPath);',
        '  [DllImport("shell32.dll")]',
        '  public static extern void ILFree(IntPtr pidl);',
        '  [DllImport("shell32.dll")]',
        '  public static extern int SHOpenFolderAndSelectItems(IntPtr pidlFolder, uint cidl, IntPtr[] apidl, uint dwFlags);',
        '}',
        "'@",
        '$pidl = [QfShell]::ILCreateFromPathW($p)',
        'if ($pidl -eq [IntPtr]::Zero) { throw "ILCreateFromPathW failed" }',
        'try { [void][QfShell]::SHOpenFolderAndSelectItems($pidl, 0, $null, 0) } finally { [QfShell]::ILFree($pidl) }',
      ].join('\n');
      return {
        mode: 'powershell-shopen',
        command: resolvePowerShellExe(),
        args: ['-NoProfile', '-STA', '-EncodedCommand', encodePowerShellScript(psScript)],
        options: {
          detached: true,
          stdio: 'ignore',
          windowsHide: true,
          env: { ...process.env, QF_TARGET_PATH: norm },
        },
      };
    }

    const escaped = norm.replace(/"/g, '');
    return {
      mode: 'explorer-select',
      command: 'explorer.exe',
      args: [`/select,"${escaped}"`],
      options: {
        detached: true,
        stdio: 'ignore',
        windowsVerbatimArguments: true,
        windowsHide: false,
      },
    };
  }

  if (platform === 'darwin') {
    const openExe = resolveDarwinExe('/usr/bin/open', 'open', platform);
    if (norm === '/') {
      return {
        mode: 'open-root',
        command: openExe,
        args: ['/'],
        options: { detached: false, stdio: ['ignore', 'ignore', 'pipe'], env: getDarwinUtf8Env() },
      };
    }
    return {
      mode: 'open-r',
      command: openExe,
      args: ['-R', norm],
      options: { detached: false, stdio: ['ignore', 'ignore', 'pipe'], env: getDarwinUtf8Env() },
    };
  }

  const parent = isExistingDirectory(norm) ? norm : path.posix.dirname(norm);
  return {
    mode: 'xdg-open',
    command: 'xdg-open',
    args: [parent],
    options: { detached: true, stdio: 'ignore' },
  };
}

/**
 * Pure helper exported for unit testing. Builds the platform command descriptor
 * for opening a file/folder with the OS default application.
 * Uses -NoProfile -STA -EncodedCommand and passes the path via QF_TARGET_PATH so
 * Unicode Chinese, spaces, &, (), #, %, commas, and $ are 100% safe.
 * Unwraps MethodInvocationException -> InnerException.NativeErrorCode to handle
 * Win32 ERROR_NO_ASSOCIATION (1155) via rundll32 shell32.dll,OpenAs_RunDLL.
 */
export function buildOpenDefaultCommand(targetPath, platform = process.platform) {
  const norm = normalizePathForPlatform(targetPath, platform);
  if (!norm) throw new Error('Target path is empty');

  if (platform === 'win32') {
    const psScript = [
      "$ProgressPreference = 'SilentlyContinue'",
      "$ErrorActionPreference = 'Stop'",
      '$p = $env:QF_TARGET_PATH',
      '$psi = New-Object System.Diagnostics.ProcessStartInfo',
      '$psi.FileName = $p',
      '$psi.UseShellExecute = $true',
      '$psi.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Normal',
      'if (Test-Path -LiteralPath $p -PathType Container) {',
      '  $psi.WorkingDirectory = $p',
      '} else {',
      '  $psi.WorkingDirectory = [System.IO.Path]::GetDirectoryName($p)',
      '}',
      'try {',
      '  [void][System.Diagnostics.Process]::Start($psi)',
      '} catch {',
      '  $ex = $_.Exception',
      '  $code = $null',
      "  if ($ex -and ($ex.PSObject.Properties.Name -contains 'NativeErrorCode')) { $code = $ex.NativeErrorCode }",
      "  if ($null -eq $code -and $ex -and $ex.InnerException -and ($ex.InnerException.PSObject.Properties.Name -contains 'NativeErrorCode')) {",
      '    $code = $ex.InnerException.NativeErrorCode',
      '  }',
      '  if ($code -eq 1155) {',
      "    Start-Process -FilePath 'rundll32.exe' -ArgumentList ('shell32.dll,OpenAs_RunDLL ' + $p)",
      '  } else {',
      '    throw',
      '  }',
      '}',
    ].join('\n');
    return {
      mode: 'powershell-shellexec',
      command: resolvePowerShellExe(),
      args: ['-NoProfile', '-STA', '-EncodedCommand', encodePowerShellScript(psScript)],
      options: {
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        env: { ...process.env, QF_TARGET_PATH: norm },
      },
    };
  }

  if (platform === 'darwin') {
    return {
      mode: 'open',
      command: resolveDarwinExe('/usr/bin/open', 'open', platform),
      args: [norm],
      options: { detached: false, stdio: ['ignore', 'ignore', 'pipe'], env: getDarwinUtf8Env() },
    };
  }

  return {
    mode: 'xdg-open',
    command: 'xdg-open',
    args: [norm],
    options: { detached: true, stdio: 'ignore' },
  };
}

export function buildClipboardCommand(platform = process.platform) {
  if (platform === 'win32') {
    const psScript = [
      "$ProgressPreference = 'SilentlyContinue'",
      "$ErrorActionPreference = 'Stop'",
      '[Console]::InputEncoding = [System.Text.Encoding]::UTF8',
      'Set-Clipboard -Value ([Console]::In.ReadToEnd())',
    ].join('\n');
    return {
      command: resolvePowerShellExe(),
      args: ['-NoProfile', '-STA', '-EncodedCommand', encodePowerShellScript(psScript)],
      options: { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] },
    };
  }
  if (platform === 'darwin') {
    return {
      command: resolveDarwinExe('/usr/bin/pbcopy', 'pbcopy', platform),
      args: [],
      options: { stdio: ['pipe', 'ignore', 'pipe'], env: getDarwinUtf8Env() },
    };
  }
  return {
    command: 'xclip',
    args: ['-selection', 'clipboard'],
    options: { stdio: ['pipe', 'ignore', 'pipe'] },
  };
}

export function buildMacFolderPickerCommand(promptText, initialPath = '', platform = 'darwin') {
  const initNorm = normalizePathForPlatform(initialPath, 'darwin');
  const hasInit = Boolean(initNorm && (platform !== process.platform || isExistingDirectory(initNorm)));
  const script = [
    'on run argv',
    '  set promptText to item 1 of argv',
    '  set initPath to ""',
    '  if (count of argv) >= 2 then set initPath to item 2 of argv',
    '  try',
    '    activate',
    '  end try',
    '  try',
    '    if initPath is not "" then',
    '      try',
    '        set defaultLoc to (POSIX file initPath) as alias',
    '        return POSIX path of (choose folder with prompt promptText default location defaultLoc)',
    '      on error number errNum',
    '        if errNum is -128 then return ""',
    '      end try',
    '    end if',
    '    return POSIX path of (choose folder with prompt promptText)',
    '  on error number -128',
    '    return ""',
    '  end try',
    'end run',
  ].join('\n');
  return {
    command: resolveDarwinExe('/usr/bin/osascript', 'osascript', platform),
    args: ['-e', script, '--', promptText, ...(hasInit ? [initNorm] : [])],
    options: { stdio: ['ignore', 'pipe', 'pipe'], env: getDarwinUtf8Env() },
  };
}

export function assertAuthorizedTarget(workspaceRoot, targetPath) {
  const normRoot = normalizeWinPath(workspaceRoot);
  const normTarget = normalizeWinPath(targetPath);
  if (!normRoot || !isExistingDirectory(normRoot)) {
    throw new Error(`Workspace directory does not exist: ${workspaceRoot}`);
  }
  if (!normTarget || !isWithinRoot(normTarget, normRoot)) {
    throw new Error('Access denied: target path is outside the active workspace');
  }
  if (!isExistingPath(normTarget)) {
    throw new Error(`File or directory does not exist: ${normTarget}`);
  }
  return { normRoot, normTarget };
}

export async function revealInExplorer(workspaceRoot, targetPath) {
  const { normTarget } = assertAuthorizedTarget(workspaceRoot, targetPath);
  const spec = buildRevealCommand(normTarget);
  if (!IS_MAC) {
    const child = spawn(spec.command, spec.args, spec.options);
    child.on('error', (err) => {
      process.stderr.write(`[quick-files] reveal error: ${err?.message || err}\n`);
    });
    child.unref();
    return { ok: true, mode: spec.mode, targetPath: normTarget };
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const child = spawn(spec.command, spec.args, {
      ...spec.options,
      detached: false,
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    if (child.stderr) {
      child.stderr.on('data', (chunk) => {
        if (stderr.length < 4096) stderr += chunk.toString('utf8');
      });
    }
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.unref();
      resolve({ ok: true, mode: spec.mode, targetPath: normTarget });
    }, 3000);
    child.on('error', (err) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      reject(new Error(`Failed to reveal in Finder: ${err?.message || err}`));
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve({ ok: true, mode: spec.mode, targetPath: normTarget });
      } else {
        reject(new Error(`Failed to reveal in Finder: ${stderr.trim() || `exit code ${code}`}`));
      }
    });
  });
}

export async function openWithDefaultApp(workspaceRoot, targetPath) {
  const { normTarget } = assertAuthorizedTarget(workspaceRoot, targetPath);
  const spec = buildOpenDefaultCommand(normTarget);
  const shouldAwait = IS_WIN || IS_MAC;
  return new Promise((resolve, reject) => {
    let settled = false;
    const child = spawn(spec.command, spec.args, {
      ...spec.options,
      detached: !shouldAwait,
      stdio: shouldAwait ? ['ignore', 'ignore', 'pipe'] : 'ignore',
    });
    let stderr = '';
    if (child.stderr) {
      child.stderr.on('data', (chunk) => {
        if (stderr.length < 4096) stderr += chunk.toString('utf8');
      });
    }
    const timer = shouldAwait
      ? setTimeout(() => {
        if (settled) return;
        settled = true;
        child.unref();
        resolve({ ok: true, mode: spec.mode, targetPath: normTarget });
      }, 3000)
      : null;

    child.on('error', (err) => {
      if (timer) clearTimeout(timer);
      if (settled) return;
      settled = true;
      reject(new Error(`Unable to launch default application: ${err?.message || err}`));
    });

    if (!shouldAwait) {
      child.unref();
      settled = true;
      resolve({ ok: true, mode: spec.mode, targetPath: normTarget });
      return;
    }

    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve({ ok: true, mode: spec.mode, targetPath: normTarget });
      } else {
        const cleaned = IS_WIN ? stripClixml(stderr) : stderr.trim();
        if (IS_MAC && (cleaned.includes('-10814') || /no application knows how to open/i.test(cleaned))) {
          reject(new Error(`No default application is associated with this file: ${path.basename(normTarget)}`));
        } else {
          reject(new Error(`Failed to open: ${cleaned || `exit code ${code}`}`));
        }
      }
    });
  });
}

export function copyToClipboard(text) {
  const value = String(text ?? '');
  return new Promise((resolve, reject) => {
    const spec = buildClipboardCommand(process.platform);
    const child = spawn(spec.command, spec.args, spec.options);
    let stderr = '';
    if (child.stderr) {
      child.stderr.on('data', (d) => {
        if (stderr.length < 4096) stderr += d.toString('utf8');
      });
    }
    if (child.stdin) {
      child.stdin.on('error', () => {});
    }
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve({ ok: true });
      } else {
        const cleaned = IS_WIN ? stripClixml(stderr) : stderr.trim();
        reject(new Error(cleaned || `${spec.command} exited ${code}`));
      }
    });
    child.stdin.end(value, 'utf8');
  });
}

export function pickFolderDialog(pluginRoot, initialPath = '', locale = '') {
  const isZh = String(locale || '').toLowerCase().startsWith('zh');
  const promptText = isZh
    ? '选择要添加到文件快选的文件夹'
    : 'Select a folder to add to Quick Files';
  if (!IS_WIN) {
    if (IS_MAC) {
      const spec = buildMacFolderPickerCommand(promptText, initialPath, 'darwin');
      return new Promise((resolve, reject) => {
        const child = spawn(spec.command, spec.args, spec.options);
        const outChunks = [];
        const errChunks = [];
        child.stdout.on('data', (c) => outChunks.push(c));
        child.stderr.on('data', (c) => errChunks.push(c));
        child.on('error', reject);
        child.on('close', (code) => {
          if (code !== 0) {
            const errMsg = Buffer.concat(errChunks).toString('utf8').trim();
            reject(new Error(errMsg || `osascript exited with ${code}`));
            return;
          }
          const selected = Buffer.concat(outChunks).toString('utf8').trim();
          if (!selected) {
            resolve({ cancelled: true, path: null });
          } else {
            const norm = normalizeWinPath(selected);
            resolve({ cancelled: false, path: isExistingDirectory(norm) ? canonicalizeDarwinCase(norm) : norm });
          }
        });
      });
    }
    return Promise.resolve({ cancelled: true, unsupported: true, path: null });
  }
  const scriptPath = path.join(pluginRoot, 'scripts', 'pick-folder.ps1');
  if (!fs.existsSync(scriptPath)) {
    return Promise.reject(new Error('Missing folder picker script scripts/pick-folder.ps1'));
  }
  const args = [
    '-NoProfile',
    '-STA',
    '-ExecutionPolicy',
    'Bypass',
    '-File',
    scriptPath,
    '-Description',
    promptText,
  ];
  const initNorm = normalizeWinPath(initialPath);
  if (initNorm && isExistingDirectory(initNorm)) {
    args.push('-InitialPath', initNorm);
  }

  return new Promise((resolve, reject) => {
    const child = spawn(resolvePowerShellExe(), args, {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const outChunks = [];
    const errChunks = [];
    child.stdout.on('data', (c) => outChunks.push(c));
    child.stderr.on('data', (c) => errChunks.push(c));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        const errMsg = stripClixml(Buffer.concat(errChunks).toString('utf8'));
        reject(new Error(errMsg || `Folder picker exited with ${code}`));
        return;
      }
      const selected = Buffer.concat(outChunks).toString('utf8').trim();
      if (!selected) {
        resolve({ cancelled: true, path: null });
      } else {
        resolve({ cancelled: false, path: normalizeWinPath(selected) });
      }
    });
  });
}
