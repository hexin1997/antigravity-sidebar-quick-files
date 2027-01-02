# Quick Files (文件快选) — Enhanced Sidebar File Explorer for Antigravity

<p align="left">
  <strong>English</strong> | <a href="./README.zh-CN.md">简体中文</a>
  &nbsp;·&nbsp; <code>v1.6.2</code>
  &nbsp;·&nbsp; <a href="./LICENSE">MIT License</a>
  &nbsp;·&nbsp; Zero Dependencies
  &nbsp;·&nbsp; <a href="./SECURITY.md">Security</a>
  &nbsp;·&nbsp; <a href="./CHANGELOG.md">Changelog</a>
</p>

A zero-dependency **MCP App** plugin for **Google Antigravity** that upgrades the side-pane file browser with workspace auto-tracking, right-click `@` path references, auto-clearing after sending a message, tri-state checkbox multi-selection, OS default-app opening, Explorer/Finder reveal, automatic **English / Chinese UI localization**, and smooth virtual scrolling for 5,000+ entries.

<p align="center">
  <img src="docs/images/01-hero-overview.png" width="100%" alt="Quick Files (文件快选) overview: auto-follow workspace, right-click @ add/cancel with auto-clear, tri-state batch select, zero-dependency local open-source plugin" />
</p>

---

## Screenshots

<p align="center">
  <img src="docs/images/02-right-click-and-batch.png" width="100%" alt="Right-click @ menu and tri-state batch multi-select" />
</p>

<p align="center">
  <img src="docs/images/03-workspace-and-search.png" width="100%" alt="Auto-follow workspace per chat and instant search highlight" />
</p>

<p align="center">
  <img src="docs/images/04-dark-mode-and-install.png" width="100%" alt="Native dark and light theme and 30-second setup" />
</p>

---

## Key Features

- **Automatic English / Chinese UI**: Adapts automatically to the host locale (`hostContext.locale` / `navigator.language`), switching all labels, tooltips, context menus, empty states, toasts, and native folder-picker prompts seamlessly between English and Simplified Chinese.
- **Auto-Follow Active Workspace**: Automatically tracks the active Antigravity conversation (including fallback lookup for pre-existing conversations, up to `2,000` conversation mappings). Temporary manual folder switches never stick permanently—switching conversations or workspaces closes the dropdown and restores that conversation's own directory. Hover any item in the dropdown and click `×` to remove unused entries without deleting local files.
- **Auto-Refresh & Anti-Misclick Protection**: Silently detects file additions, deletions, and renames across the workspace root, expanded folders, and search results (~0.5s handle-free polling + hover/focus checks without locking Windows folders). Freezes background row shifts during clicks, double-clicks, and open context menus to prevent misclicking adjacent files, and immediately clears ghost rows on missing-file errors.
- **Right-Click `@` Mention Toggle**: Right-click any file or folder to attach `@filename` (turns into **Cancel `@`** on already-staged items). Uses SEP-1865 `ui/update-model-context` to pass lightweight absolute + relative path references—never stuffing file contents into context—so large files and cross-directory temp picks work instantaneously.
- **Auto-Clear Staged `@` List After Sending**: Uses the official `PreInvocation` hook to track top-level user prompt turns and automatically clears the sidebar's staged pills and green indicators once a message is sent. Includes a timestamp race guard (never wipes items staged right *after* hitting Send) and ignores tool-loop follow-ups (`invocationNum > 0`) and subagents.
  > Note: Because MCP Apps `ui/update-model-context` is one-way, dismissing a chip directly on the composer before sending does not notify the iframe. To remove a staged item before sending, click `×` on its pill at the top of the Quick Files pane (or right-click → Cancel `@`).
- **Open with Default App & Reveal in File Manager**: Double-click any file (or press `Enter`) to launch it in the OS default application (triggers Windows "Open with" dialog if no association exists; built-in double-trigger guard). Right-click supports Reveal in Explorer/Finder and UTF-8 safe Copy Full Path.
- **Clean Single / Multi-Select Separation & Tri-State Checkboxes**:
  - In both modes, **left-clicking a folder only expands/collapses it**—it never accidentally selects all children.
  - Entering multi-select when only a folder is highlighted clears that highlight so descendants aren't unexpectedly checked.
  - Click a folder's **checkbox** to select/unselect all its descendants: amber `−` means partially selected, blue `✓` means fully selected.
  - Collapsing a folder in multi-select **preserves** its checked children; right-clicking an unselected item opens a single-item menu without disturbing existing selections.
  - Supports the toolbar multi-select toggle, `Ctrl+Click`, `Shift+Click` / `Shift+↑↓`, and `Ctrl+A`.
- **Fast Search & Pill Jump-to-File**: Press `Ctrl+F` or `/` to filter files with yellow keyword highlights. In search mode, **single-clicking a folder** jumps straight to it and expands it in the directory tree (`350ms` double-click guard). Clicking any `@` pill at the top expands nested folders, scrolls to center, and briefly flashes the target row.
- **Rich File Icons & Virtual Scrolling**: Dedicated SVG icons for Word, PPT, Excel, CSV, PDF, LaTeX, Jupyter Notebook, data formats, archives, code, media, and more; `5,000` entries per directory + virtual scrolling + `O(1)` arrow-key navigation.
- **Zero External Dependencies**: Uses only built-in Node.js modules with a pre-bundled `dist/ui.html`—no `npm install` needed.

---

## Installation

### Prerequisites
- **Node.js** 18+ installed and available on your system `PATH` (`node -v`).
  - *macOS tip*: If Node.js is installed via Homebrew/nvm and Antigravity cannot find it from Finder launch, verify `node` is linked into a standard PATH location (e.g., `/opt/homebrew/bin/node` or `/usr/local/bin/node`). Accessing protected folders such as Desktop/Documents/Downloads for the first time may prompt macOS privacy permission.

### Option 1: One-Line `agy` CLI Install (Recommended)

```bash
agy plugin install https://github.com/hexin1997/antigravity-sidebar-quick-files.git
```

### Option 2: Download Release ZIP & Ask Antigravity AI to Install

1. Download **`quick-files-v1.6.2.zip`** from the [Latest Release](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases/latest).
2. Send this prompt to Antigravity AI (replace with your downloaded file path):

> Please install `<full path to quick-files-v1.6.2.zip>` as a global Antigravity plugin:
> 1. Extract its contents into `~/.gemini/config/plugins/quick-files/` (`%USERPROFILE%\.gemini\config\plugins\quick-files\` on Windows) so `plugin.json` sits directly inside that folder (no nested `quick-files/quick-files/`).
> 2. Verify that Node.js is installed (`node -v`).
> 3. Do not modify `config.json`.

### Option 3: Manual Extraction

Extract the contents of `quick-files-v1.6.2.zip` directly into your global plugins directory:
- **Windows**: `%USERPROFILE%\.gemini\config\plugins\quick-files\`
- **macOS / Linux**: `~/.gemini/config/plugins/quick-files/`

Ensure `plugin.json` is at the root of `quick-files/`:

```text
quick-files/
├── plugin.json
├── mcp_config.json
├── hooks.json
├── package.json
├── LICENSE
├── README.md
├── README.zh-CN.md
├── SECURITY.md
├── CHANGELOG.md
├── assets/
│   └── logo.svg
├── dist/
│   ├── server.mjs
│   └── ui.html
├── docs/
│   └── images/
├── scripts/
└── src/
```

Restart Antigravity (or refresh plugins), then click **`+` → Plugins → Quick Files** in the conversation side pane.

---

## Platform Support

| Platform | Support |
| :--- | :--- |
| **Windows** | Full support (native folder picker dialog, comma-safe `SHOpenFolderAndSelectItems` reveal, `ShellExecute` default-app open) |
| **macOS** | Full support (APFS case canonicalization & `/tmp` ↔ `/private/tmp`, NFD/NFC search, `⌘` shortcuts, zero-TCC `osascript` folder picker, `open -R` Reveal in Finder, UTF-8 `pbcopy` clipboard, POSIX `0755`/`0644` ZIP) |
| **Linux** | Browse (case-sensitive paths), `@` add, default-app open, reveal in file manager, copy full path (requires `xclip`); use auto-tracking or "Enter path manually…" for adding folders |

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Ctrl+F` / `⌘+F` / `/` | Focus search box (`Esc` clears active filter) |
| `↑` / `↓` | Move focus (`O(1)` index jump); `Shift+↑` / `Shift+↓` range select |
| `←` / `→` | Collapse / jump to parent folder, or expand folder |
| `Enter` | Expand folder, or open file with OS default app |
| `Space` | Toggle `@` stage state for the selected item |
| `Ctrl+A` / `⌘+A` | Select all visible items |
| `Ctrl+Click` / `⌘+Click` | Toggle multi-select (`Control+Click` remains native right-click on macOS) |
| `Esc` | Close menus / clear selection and exit multi-select |

---

## Security & Local Architecture

Quick Files is designed exclusively for **local Antigravity Desktop and CLI workspaces** (local `stdio` MCP servers and hooks do not run on cloud Remote Agents):

- **Zero network requests & zero telemetry**: All UI assets (CSS, JS, SVG) are bundled inline inside `dist/ui.html`.
- **Workspace confinement**: Every directory listing, search, reveal, and default-app launch is validated against the active workspace root using `realpathSync` symlink checks.
- **Safe subprocess handling**: Windows PowerShell actions use `-NoProfile -STA -EncodedCommand` and pass paths via environment variables (no shell string interpolation).
- **Strict data isolation**: Runtime workspace records live solely under `${PLUGIN_DATA}` (`~/.gemini/antigravity/plugin_data/quick-files/`). The plugin never reads or modifies `~/.gemini/config/config.json`.

See [`SECURITY.md`](./SECURITY.md) for the complete subprocess inventory and vulnerability reporting policy.

---

## Development & Build

After editing files in `src/ui/` or `src/server/`, run the zero-dependency build & syntax-check script to regenerate `dist/ui.html`:

```bash
node scripts/build.mjs
```

---

## Changelog

### v1.6.2 (2027-01-03)
- **Clean macOS adaptation**: Zero-TCC `osascript` (`on run argv`) folder picker, reliable Finder reveal (`open -R`) and default-app launch (`open` with `-10814` unassociated error handling), UTF-8 safe `pbcopy`, native macOS fonts & Apple file icons, trackpad `overscroll-behavior: contain`, platform-aware labels (`Reveal in Finder`, `~/Projects/MyApp`), and proper `⌘` shortcuts (preserving `Control+Click` and Emacs `Ctrl+F`).
- **macOS filesystem & path fixes**: APFS `realpathSync.native` canonicalization and `/tmp` ↔ `/private/tmp` containment safety, NFC/NFD search matching & highlighting, POSIX root `/` & backslash-in-filename safety, hiding `Icon\r` when hidden files are off, `~` / `file://` / quoted-path cleanup, expanded macOS fallback exclusions, and executable-bit `agentapi` detection.
- **Packaging polish**: Added `#!/usr/bin/env node` shebangs, normalized text files to LF, cleared `treePointerDown` on menu close, and packaged the release ZIP with Unix permissions (`0755`/`0644`).

<details>
<summary>Earlier releases (v1.6.1 · v1.6.0 · v1.5.6 · v1.5.4)</summary>

- **v1.6.1 (2026-12-31)**: Handle-free automatic directory refresh (~0.5s cadence + hover/focus checks without `fs.watch()` folder locks), anti-misclick interaction freeze (`pointerdown`, `400ms` double-click grace, open context menu), instant ghost-row cleanup on `ENOENT`, and fixed deleted expanded subfolder collapse rendering.
- **v1.6.0 (2026-12-29)**: Full English/Chinese UI localization (`hostContext.locale` / `navigator.language` + live switching), Marketplace-ready `plugin.json` schema and English metadata, English default `README.md` with `README.zh-CN.md`, added `SECURITY.md` and `CHANGELOG.md`, improved multi-select entry when only a folder is highlighted, and bilingual EN/ZH directory-not-found recovery.
- **v1.5.6 (2026-12-27)**: Fixed fresh-install workspace dropdown closing during empty-workspace polling, improved ungrouped conversation binding and auto-detection of local `agentapi`, added empty-state manual path entry, replaced screenshots with sanitized `DemoProject` 16:9 showcase cards, and added Star callouts.
- **v1.5.4 (2026-12-27)**: Initial public open-source release with auto workspace tracking, right-click `@` mentions, tri-state batch multi-select, default-app opening, Explorer/Finder reveal, search highlighting, SVG file icons, virtual scrolling, and zero third-party dependencies.

</details>

See [`CHANGELOG.md`](./CHANGELOG.md) for the full changelog and [GitHub Releases](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases) for bilingual release notes and downloadable archives.

---

## ⭐ Support

> [!TIP]
> I'm a student and indie developer, so every **Star ⭐** truly means a lot to me and keeps this project going! If **Quick Files** makes your Google Antigravity workflow smoother, please consider starring this repository in the top-right corner — feedback, issues, and shares with fellow Antigravity users are always welcome 🙌

---

## License

[MIT](./LICENSE) © [爱摸鱼的喵喵 (hexin1997)](https://github.com/hexin1997)
