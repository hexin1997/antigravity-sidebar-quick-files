import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { isExistingDirectory, isExistingPath, isWithinRoot, normalizeWinPath } from './workspace.mjs';

const IS_WIN = process.platform === 'win32';
const WIN_POWERSHELL_ABS = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

export function resolvePowerShellExe() {
  if (IS_WIN && fs.existsSync(WIN_POWERSHELL_ABS)) {
    return WIN_POWERSHELL_ABS;
  }
  return 'powershell.exe';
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
export function buildRevealCommand(targetPath) {
  const norm = normalizeWinPath(targetPath);
  if (!norm) throw new Error('目标路径为空');

  if (IS_WIN) {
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

  if (process.platform === 'darwin') {
    return {
      mode: 'open-r',
      command: 'open',
      args: ['-R', norm],
      options: { detached: true, stdio: 'ignore' },
    };
  }

  const parent = isExistingDirectory(norm) ? norm : path.dirname(norm);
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
export function buildOpenDefaultCommand(targetPath) {
  const norm = normalizeWinPath(targetPath);
  if (!norm) throw new Error('目标路径为空');

  if (IS_WIN) {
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

  if (process.platform === 'darwin') {
    return {
      mode: 'open',
      command: 'open',
      args: [norm],
      options: { detached: true, stdio: 'ignore' },
    };
  }

  return {
    mode: 'xdg-open',
    command: 'xdg-open',
    args: [norm],
    options: { detached: true, stdio: 'ignore' },
  };
}

export function assertAuthorizedTarget(workspaceRoot, targetPath) {
  const normRoot = normalizeWinPath(workspaceRoot);
  const normTarget = normalizeWinPath(targetPath);
  if (!normRoot || !isExistingDirectory(normRoot)) {
    throw new Error(`工作区目录不存在：${workspaceRoot}`);
  }
  if (!normTarget || !isWithinRoot(normTarget, normRoot)) {
    throw new Error('拒绝访问：目标路径超出当前工作区范围');
  }
  if (!isExistingPath(normTarget)) {
    throw new Error(`文件或目录不存在：${normTarget}`);
  }
  return { normRoot, normTarget };
}

export async function revealInExplorer(workspaceRoot, targetPath) {
  const { normTarget } = assertAuthorizedTarget(workspaceRoot, targetPath);
  const spec = buildRevealCommand(normTarget);
  const child = spawn(spec.command, spec.args, spec.options);
  child.on('error', (err) => {
    process.stderr.write(`[quick-files] reveal error: ${err?.message || err}\n`);
  });
  child.unref();
  return { ok: true, mode: spec.mode, targetPath: normTarget };
}

export async function openWithDefaultApp(workspaceRoot, targetPath) {
  const { normTarget } = assertAuthorizedTarget(workspaceRoot, targetPath);
  const spec = buildOpenDefaultCommand(normTarget);
  return new Promise((resolve, reject) => {
    let settled = false;
    const child = spawn(spec.command, spec.args, {
      ...spec.options,
      detached: !IS_WIN,
      stdio: IS_WIN ? ['ignore', 'ignore', 'pipe'] : 'ignore',
    });
    let stderr = '';
    if (child.stderr) {
      child.stderr.on('data', (chunk) => {
        if (stderr.length < 4096) stderr += chunk.toString('utf8');
      });
    }
    const timer = IS_WIN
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
      reject(new Error(`无法启动默认打开程序：${err?.message || err}`));
    });

    if (!IS_WIN) {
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
        const cleaned = stripClixml(stderr);
        reject(new Error(`打开失败：${cleaned || `退出码 ${code}`}`));
      }
    });
  });
}

export function copyToClipboard(text) {
  const value = String(text ?? '');
  return new Promise((resolve, reject) => {
    if (IS_WIN) {
      const psScript = [
        "$ProgressPreference = 'SilentlyContinue'",
        '$ErrorActionPreference = \'Stop\'',
        '[Console]::InputEncoding = [System.Text.Encoding]::UTF8',
        'Set-Clipboard -Value ([Console]::In.ReadToEnd())',
      ].join('\n');
      const child = spawn(
        resolvePowerShellExe(),
        ['-NoProfile', '-STA', '-EncodedCommand', encodePowerShellScript(psScript)],
        { windowsHide: true, stdio: ['pipe', 'ignore', 'pipe'] },
      );
      let stderr = '';
      child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
      child.on('error', reject);
      child.on('close', (code) => {
        if (code === 0) resolve({ ok: true });
        else reject(new Error(stripClixml(stderr) || `Set-Clipboard exited ${code}`));
      });
      child.stdin.end(value, 'utf8');
      return;
    }
    const cmd = process.platform === 'darwin' ? 'pbcopy' : 'xclip';
    const args = process.platform === 'darwin' ? [] : ['-selection', 'clipboard'];
    const child = spawn(cmd, args, { stdio: ['pipe', 'ignore', 'pipe'] });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ ok: true });
      else reject(new Error(`${cmd} exited ${code}`));
    });
    child.stdin.end(value, 'utf8');
  });
}

export function pickFolderDialog(pluginRoot, initialPath = '') {
  if (!IS_WIN) {
    if (process.platform === 'darwin') {
      const initNorm = normalizeWinPath(initialPath);
      const hasInit = Boolean(initNorm && isExistingDirectory(initNorm));
      const script = [
        'try',
        hasInit
          ? '  set chosen to POSIX path of (choose folder with prompt "选择要添加到文件快选的文件夹" default location POSIX file (system attribute "QF_INITIAL_PATH"))'
          : '  set chosen to POSIX path of (choose folder with prompt "选择要添加到文件快选的文件夹")',
        '  return chosen',
        'on error number -128',
        '  return ""',
        'end try',
      ].join('\n');
      return new Promise((resolve, reject) => {
        const child = spawn('osascript', ['-e', script], {
          stdio: ['ignore', 'pipe', 'pipe'],
          env: hasInit ? { ...process.env, QF_INITIAL_PATH: initNorm } : process.env,
        });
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
            resolve({ cancelled: false, path: normalizeWinPath(selected) });
          }
        });
      });
    }
    return Promise.resolve({ cancelled: true, unsupported: true, path: null });
  }
  const scriptPath = path.join(pluginRoot, 'scripts', 'pick-folder.ps1');
  if (!fs.existsSync(scriptPath)) {
    return Promise.reject(new Error('缺少目录选择脚本 scripts/pick-folder.ps1'));
  }
  const args = ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', scriptPath];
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
