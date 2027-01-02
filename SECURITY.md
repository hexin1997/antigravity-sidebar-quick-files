# Security Policy

## Scope & Runtime Model

**Quick Files** (`quick-files`) is designed exclusively for **local Google Antigravity Desktop and CLI workspaces**. It runs a local `stdio` MCP server (`dist/server.mjs`) and lifecycle hooks (`scripts/sync-workspace.mjs`). Because local `stdio` MCP servers and hooks require host filesystem access, this plugin is **not** intended for cloud Remote Agent sessions.

## Security Guarantees

1. **Zero Network Access & Zero Telemetry**
   - The plugin makes **no** outbound HTTP/HTTPS requests and collects **no** analytics or telemetry.
   - `dist/ui.html` is fully self-contained (all CSS, JavaScript, and SVG icons are inlined). `scripts/build.mjs` explicitly fails the build if any external `http(s)` `<script>` or `<link>` reference is detected or if the bundle exceeds `1 MiB`.

2. **Strict Workspace Confinement**
   - Directory listing (`qf_list_dir`), file search (`qf_search_files`), reveal in file manager (`qf_reveal_in_explorer`), and open with default app (`qf_open_default`) all enforce `isWithinRoot(target, workspaceRoot)` in `src/server/workspace.mjs` and `src/server/actions.mjs`.
   - Containment checks resolve symlinks via `fs.realpathSync` (`fs.realpathSync.native` on macOS for APFS case canonicalization and `/tmp` ↔ `/private/tmp` handling) to prevent path-traversal and symlink-escape attacks.
   - Recursive search deduplicates visited real directories to avoid symlink cycles and caps scanned entries (`15,000`) and depth (`12`).

3. **Data & Configuration Isolation**
   - Runtime state (`workspace_registry.json` and optional `context_diag.json`) is stored strictly inside `${PLUGIN_DATA}` (`~/.gemini/antigravity/plugin_data/quick-files/`).
   - The plugin **never** reads, writes, or alters `~/.gemini/config/config.json`.
   - User home directories, OS system directories (e.g., `C:\Windows`, `System32`, macOS `/`, `/tmp`, `/private/tmp`, `/var`, `/Applications`, `/System`, `/Library`, `/usr`, `/bin`, `/sbin`, `/etc`, and `.app/Contents`), and the plugin's own install/data directories are excluded from workspace auto-discovery.

4. **Safe Subprocess Handling (Complete Inventory)**
   No user-supplied path is interpolated directly into a shell command string:
   - **MCP Server (`mcp_config.json`)**: `node ${PLUGIN_ROOT}/dist/server.mjs --plugin-root=${PLUGIN_ROOT} --data-dir=${PLUGIN_DATA}` (`stdio` transport, zero third-party packages).
   - **Hooks (`hooks.json`)**: `node ./scripts/sync-workspace.mjs` on `SessionStart` and `PreInvocation` (read-only hook stdin JSON, fast-skips `invocationNum > 0` and subagents, always fails open with `{}`).
   - **Open with Default App (`qf_open_default`)**:
     - Windows: `powershell.exe -NoProfile -STA -EncodedCommand <base64>` with target path passed via `QF_TARGET_PATH` env var (`ProcessStartInfo.UseShellExecute = true`; falls back to `OpenAs_RunDLL` on Win32 error `1155`).
     - macOS: `/usr/bin/open <path>` (direct `spawn` argv, awaits exit status/`stderr`, handles `-10814` unassociated files).
     - Linux: `xdg-open <path>` (direct `spawn` argv, no shell).
   - **Reveal in File Manager (`qf_reveal_in_explorer`)**:
     - Windows: `explorer.exe /select,"<path>"` (or PowerShell `SHOpenFolderAndSelectItems` via `QF_TARGET_PATH` env var when the path contains commas).
     - macOS: `/usr/bin/open -R <path>` (or `/usr/bin/open /` for root; direct `spawn` argv, awaits exit status/`stderr`).
     - Linux: `xdg-open <parentDir>`.
   - **Native Folder Picker (`qf_open_folder_picker`)**:
     - Windows: `powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File scripts/pick-folder.ps1` (parameterized `-InitialPath` / `-Description`).
     - macOS: `/usr/bin/osascript -e <script> -- <prompt> [initialPath]` using pure `on run argv` `choose folder` (no `Finder` or `System Events` scripting, avoiding unnecessary TCC Automation prompts).
   - **UTF-8 Clipboard Copy (`qf_copy_text`)**:
     - Windows: `powershell.exe -NoProfile -STA -EncodedCommand` reading UTF-8 text from `stdin` into `Set-Clipboard`.
     - macOS: `/usr/bin/pbcopy` with explicit UTF-8 `LANG`/`LC_CTYPE` env fallback reading from `stdin`.
     - Linux: `xclip -selection clipboard` reading from `stdin`.
   - **Optional Conversation Workspace Lookup**:
     - Calls local `agentapi get-conversation-metadata <safeConvId>` only when `ANTIGRAVITY_LS_ADDRESS` is set and a conversation ID is unmapped (strictly validated by `isSafeConversationId`). Can be disabled entirely with `QF_DISABLE_AGENTAPI=1`.

5. **DOM / XSS Safety**
   - File names, paths, search highlights, error messages, and staged pills are rendered via `textContent` or HTML-escaped (`esc(...)`).

## Reporting a Vulnerability

If you discover a security issue, please open a private advisory or report via GitHub Issues:
- Repository: https://github.com/hexin1997/antigravity-sidebar-quick-files/issues
- Please include reproduction steps, OS/Antigravity version, and expected vs. actual behavior.
