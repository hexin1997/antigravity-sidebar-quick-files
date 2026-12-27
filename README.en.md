# Quick Files (文件快选) — Enhanced Sidebar File Explorer for Antigravity

<p align="left">
  <a href="./README.md">简体中文</a> | <strong>English</strong>
  &nbsp;·&nbsp; <code>v1.5.6</code>
  &nbsp;·&nbsp; <a href="./LICENSE">MIT License</a>
  &nbsp;·&nbsp; Zero Dependencies
</p>

A zero-dependency **MCP App** plugin for **Google Antigravity** that upgrades the side-pane file browser with workspace auto-tracking, right-click `@` path references, auto-clearing after sending a message, tri-state checkbox multi-selection, OS default-app opening, Explorer/Finder reveal, and smooth virtual scrolling for 5,000+ entries.

---

## Screenshots

<table>
  <tr>
    <th align="center">1. Open from Side Pane</th>
    <th align="center">2. Right-Click <code>@</code> & Quick Actions</th>
    <th align="center">3. Tri-State Multi-Select & Batch <code>@</code></th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/images/01-open-entry.png" width="240" alt="Open Quick Files from side pane + menu -> Plugins -> 文件快选" />
      <br /><sub>Click <code>+</code> → <b>Plugins</b> → <b>Quick Files (文件快选)</b> in the side pane</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/02-context-menu.png" width="240" alt="Right-click menu showing Cancel @, Open with default app, Reveal in Explorer, and Copy full path" />
      <br /><sub>Dynamic <code>@ Add</code> / <code>Cancel @</code> toggle, open with default app, reveal folder, copy full path, and top pill jump-to-file</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/03-multi-select.png" width="240" alt="Multi-select mode with amber partial folder checkbox, selected Python files, and batch @ pills" />
      <br /><sub>Amber <code>−</code> partial / blue <code>✓</code> full checkboxes, collapse-safe selection, batch <code>@</code>, and auto-clear after send</sub>
    </td>
  </tr>
  <tr>
    <th align="center">4. Multi-Workspace Auto-Follow & Quick Return</th>
    <th align="center">5. Instant Search Highlight & Folder Jump</th>
    <th align="center">6. Native Dark Theme & Rich File Icons</th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/images/04-workspace-switcher.png" width="240" alt="Workspace dropdown switcher with one-click return to current conversation workspace and remove button" />
      <br /><sub>Temporarily browse any folder and return to the active workspace in one click; hover <code>×</code> removes entries without deleting files</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/05-search-highlight.png" width="240" alt="Instant search with highlighted matches and relative subpaths" />
      <br /><sub>Press <code>Ctrl+F</code> / <code>/</code> for live filtering with yellow highlights and subpaths; single-click a folder to jump and expand it in the tree</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/06-dark-theme-icons.png" width="240" alt="Native dark theme with custom SVG icons for Word, PPT, Excel, CSV, PDF, LaTeX, Jupyter, archives, and code" />
      <br /><sub>Follows host light/dark theme with crisp icons for Word, PPT, Excel, CSV, PDF, LaTeX, Jupyter, data, archives, and code files</sub>
    </td>
  </tr>
</table>

---

## Key Features

- **Auto-Follow Active Workspace**: Automatically tracks the active Antigravity conversation (including fallback lookup for pre-existing conversations, up to `2,000` conversation mappings). Temporary manual folder switches never stick permanently—switching conversations or workspaces closes the dropdown and restores that conversation's own directory. Hover any item in the dropdown and click `×` to remove unused entries without deleting local files.
- **Right-Click `@` Mention Toggle**: Right-click any file or folder to attach `@filename` (turns into **Cancel `@`** on already-staged items). Uses SEP-1865 `ui/update-model-context` to pass lightweight absolute + relative path references—never stuffing file contents into context—so large files and cross-directory temp picks work instantaneously.
- **Auto-Clear Staged `@` List After Sending**: Uses the official `PreInvocation` hook to track top-level user prompt turns and automatically clears the sidebar's staged pills and green indicators once a message is sent. Includes a timestamp race guard (never wipes items staged right *after* hitting Send) and ignores tool-loop follow-ups (`invocationNum > 0`) and subagents.
  > Note: Because MCP Apps `ui/update-model-context` is one-way, dismissing a chip directly on the composer before sending does not notify the iframe. To remove a staged item before sending, click `×` on its pill at the top of the Quick Files pane (or right-click → Cancel `@`).
- **Open with Default App & Reveal in File Manager**: Double-click any file (or press `Enter`) to launch it in the OS default application (triggers Windows "Open with" dialog if no association exists; built-in double-trigger guard). Right-click supports Reveal in Explorer/Finder and UTF-8 safe Copy Full Path.
- **Single-Select / Multi-Select Separation & Tri-State Checkboxes**:
  - Plain left-click on a folder **always expands or collapses** it in both single-select and multi-select modes.
  - Only clicking a folder's **checkbox** selects/deselects all descendants (amber `−` for partial, blue `✓` for full).
  - Checked items inside collapsed folders are preserved in multi-select mode; right-clicking an unchecked row opens a single-item menu without mutating existing selections.
  - Supports the toolbar multi-select toggle, `Ctrl+Click`, `Shift+Click` / `Shift+↑↓`, and `Ctrl+A`.
- **Fast Search & `@` Pill Locate**: Press `Ctrl+F` or `/` to search with keyword highlighting. Single-clicking a folder in search results jumps straight to it and expands it in the tree (with a `350ms` accidental double-click guard). Clicking any `@` pill at the top expands nested folders, centers the file, and briefly highlights it.
- **File-Type SVG Icons & Virtualization**: Distinct icons for Word, PowerPoint, Excel, CSV, PDF, LaTeX, Jupyter Notebook, data, archives, code, markdown, and media files. Lists up to `5,000` entries per directory using virtual scrolling and `O(1)` keyboard navigation.
- **Zero External Dependencies**: Uses only built-in Node.js modules with a pre-built `dist/ui.html`. No `npm install` required.

---

## Installation

### Prerequisites
- **Node.js** (18+ recommended) available on your `PATH` (`node -v`).

### Option 1: Install via `agy` CLI (Recommended)

```bash
agy plugin install https://github.com/hexin1997/antigravity-sidebar-quick-files.git
```

### Option 2: Download Release ZIP & Let Antigravity AI Install It

1. Download **`quick-files-v1.5.6.zip`** from the [Latest Release](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases/latest).
2. Send this prompt (replacing the path) to Antigravity:

> Please install `<full path to quick-files-v1.5.6.zip>` as a global Antigravity plugin:
> 1. Extract directly into `~/.gemini/config/plugins/quick-files/` (Windows: `%USERPROFILE%\.gemini\config\plugins\quick-files\`) so `plugin.json` is right at that folder root (no extra nested `quick-files` directory);
> 2. Verify that Node.js is installed (`node -v`);
> 3. Do not modify `config.json`.

### Option 3: Manual Extraction

Extract the contents of `quick-files-v1.5.6.zip` directly into your global plugins directory:
- **Windows**: `%USERPROFILE%\.gemini\config\plugins\quick-files\` (e.g., `C:\Users\<username>\.gemini\config\plugins\quick-files\`)
- **macOS / Linux**: `~/.gemini/config/plugins/quick-files/`

Ensure the directory layout has `plugin.json` directly inside `quick-files/` (no double nesting):

```text
quick-files/
├── plugin.json
├── mcp_config.json
├── hooks.json
├── package.json
├── LICENSE
├── README.md
├── README.en.md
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

Restart Antigravity (or refresh plugins), then click **`+` → Plugins → Quick Files (`文件快选`)** in the right side pane.

---

## Platform Support

| Platform | Support |
| :--- | :--- |
| **Windows** | Full support (native folder picker dialog, `SHOpenFolderAndSelectItems` for paths containing commas, `ShellExecute` default open) |
| **macOS** | Full support (case-sensitive paths, native `osascript` folder picker, `open -R` reveal, `pbcopy` clipboard) |
| **Linux** | Full file browsing (case-sensitive paths), `@` staging, default open, reveal, and clipboard (`xclip` required); use auto-discovery or manual path input instead of native folder dialog |

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Ctrl+F` / `/` | Focus search box (`Esc` clears search) |
| `↑` / `↓` | Move selection (`O(1)` lookup); `Shift+↑` / `Shift+↓` range select |
| `←` / `→` | Collapse / jump to parent folder, or expand folder |
| `Enter` | Expand folder, or open file with OS default app |
| `Space` | Toggle `@` stage state for selected items |
| `Ctrl+A` | Select all visible items |
| `Esc` | Close menus / clear selection and exit multi-select mode |

---

## Development & Build

After editing files in `src/ui/` or `src/server/`, run the zero-dependency build & syntax-check script to regenerate `dist/ui.html`:

```bash
node scripts/build.mjs
```

---

## Privacy

- Runs 100% locally with **zero telemetry and zero external network requests**.
- Runtime workspace records are stored separately in `~/.gemini/antigravity/plugin_data/quick-files/` and never written into the plugin directory.

---

## ⭐ Support

> [!TIP]
> I'm a student and indie developer, so every **Star ⭐** truly means a lot to me and keeps this project going! If **Quick Files** makes your Google Antigravity workflow smoother, please consider starring this repository in the top-right corner — feedback, issues, and shares with fellow Antigravity users are always welcome 🙌

---

## License

[MIT](./LICENSE) © [爱摸鱼的喵喵](https://github.com/hexin1997)
