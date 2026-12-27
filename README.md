# 文件快选 (Quick Files) — Antigravity 侧边栏增强文件浏览器

> **Quick Files** is a zero-dependency **MCP App** plugin for **Google Antigravity** (`v1.5.4`). It adds an enhanced file explorer tab to the side pane that automatically tracks the active conversation's workspace, lets you right-click any file or folder to attach `@` path references to chat, supports tri-state checkbox multi-selection with collapse preservation, opens files with OS default applications, reveals items in Explorer/Finder, and renders 5,000+ entries smoothly via virtual scrolling.

---

## 核心亮点 / Key Features

- **自动跟随对话工作区（Auto-follow Active Workspace）**：自动识别 Antigravity 当前对话（含历史对话兜底，支持高达 `2,000` 条对话映射）并秒切目录；临时手动切去其他文件夹仅作当前浏览与添加，切换对话或工作区后自动收起下拉面板并恢复当前对话对应目录。悬停下拉目录项可点击右侧 `×` 移除不再使用的记录（不删除本地文件）。
- **右键 `@` 添加 / 取消（Right-click `@` Mention Toggle）**：右键文件或文件夹 → `@ 添加到当前对话`（已添加后自动切换为 `取消 @ 添加`）。本质通过 SEP-1865 `ui/update-model-context` 传入轻量绝对路径 + 相对路径引用，不塞正文、不占上下文、跨目录临时添加亦可直达。
- **默认程序打开与系统定位（Open Default & Reveal）**：双击文件（或按 `Enter`）直接调用系统默认程序打开（无关联程序时自动弹出 Windows「打开方式」对话框，内置防连点保护）；右键支持「打开文件所在位置」与 UTF-8 安全「复制完整路径」。
- **单选 / 多选分离与三态复选框（Tri-state Multi-select）**：
  - 无论单选还是多选模式，**左键点击文件夹仅展开/折叠，不会误全选**。
  - 点击文件夹前面的**复选框**才全选/取消其下文件；琥珀色 `−` 为部分选中，蓝色 `✓` 为全部选中。
  - 多选模式下折叠文件夹**保留**其下已勾选项；右键未勾选项仅弹出单项菜单，不破坏现有勾选。
  - 支持顶部多选按钮、`Ctrl+Click`、`Shift+Click` / `Shift+↑↓`、`Ctrl+A`。
- **高效搜索与 `@` 胶囊定位（Search Jump & Pill Locate）**：`Ctrl+F` 或 `/` 聚焦搜索框（关键词高亮）；搜索模式下**单击文件夹**直接跳转并在目录树中展开（内置 `350ms` 防误折保护）；点击顶部 `@` 胶囊自动展开嵌套目录、居中定位并短暂高亮该文件。
- **丰富矢量图标与大目录流畅度（Icons & Virtualization）**：内置 Word、PPT、Excel、CSV、PDF、LaTeX、Jupyter Notebook、科研数据、压缩包、代码、媒体等独立 SVG 图标；单目录上限 `5,000` 项 + 虚拟滚动渲染 + `O(1)` 方向键导航，数千文件依然丝滑。
- **零外部依赖（Zero Dependencies）**：仅依赖本机 Node.js 内置模块，内置打包成品 `dist/ui.html`，无需 `npm install`。

---

## 安装方式 / Installation

### 前提条件 / Prerequisites
- 本机已安装 **Node.js**（建议 18+，且已在系统 `PATH` 中，终端运行 `node -v` 可输出版本号）。

### 方式一：`agy` CLI 一键安装（推荐）

```bash
agy plugin install https://github.com/hexin1997/antigravity-sidebar-quick-files.git
```

### 方式二：下载 Release 安装包，发给 Antigravity AI 自动安装

1. 前往 [Releases 页面](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases/latest) 下载最新的 **`quick-files-v1.5.4.zip`**。
2. 将下面这段话（替换为压缩包真实路径）发给 Antigravity AI：

> 帮我把 `这里换成 quick-files-v1.5.4.zip 的完整路径` 安装为 Antigravity 全局插件：
> 1. 解压到全局插件目录 `~/.gemini/config/plugins/quick-files/`（Windows 为 `%USERPROFILE%\.gemini\config\plugins\quick-files\`），确保该目录下直接就是 `plugin.json`（不要多套一层 `quick-files` 文件夹）；
> 2. 检查一下我电脑是否安装了 Node.js（`node -v`）；
> 3. 不要修改 `config.json`。

### 方式三：手动解压安装

将 `quick-files-v1.5.4.zip` 中的**全部内容**直接解压到 Antigravity 全局插件目录：
- **Windows**：`%USERPROFILE%\.gemini\config\plugins\quick-files\`（即 `C:\Users\<用户名>\.gemini\config\plugins\quick-files\`）
- **macOS / Linux**：`~/.gemini/config/plugins/quick-files/`

请确认目录结构如下（**不要**多套一层 `quick-files/quick-files/`）：

```text
quick-files/
├── plugin.json
├── mcp_config.json
├── hooks.json
├── package.json
├── LICENSE
├── README.md
├── assets/
│   └── logo.svg
├── dist/
│   ├── server.mjs
│   └── ui.html
├── scripts/
└── src/
```

安装完成后重启 Antigravity（或刷新插件列表），在对话右侧面板顶部点击 **`+` →「文件快选」** 即可打开使用。

---

## 平台支持 / Platform Support

| 平台 | 支持情况 |
| :--- | :--- |
| **Windows** | 完整支持全部功能（包括原生文件夹选择弹窗、`SHOpenFolderAndSelectItems` 逗号路径定位、`ShellExecute` 默认打开） |
| **macOS** | 完整支持全部功能（支持大小写敏感路径、`osascript` 原生文件夹选择弹窗、`open -R` 定位、`pbcopy` 复制） |
| **Linux** | 支持文件浏览（含大小写敏感路径）、`@` 添加、默认打开、打开所在位置、复制完整路径（需安装 `xclip`）；「选择本地文件夹…」弹窗暂用自动收录或「手动输入路径…」替代 |

---

## 常用快捷操作 / Shortcuts

- `Ctrl+F` / `/`：聚焦搜索框（搜索态按 `Esc` 清空筛选）
- `↑` / `↓`：上下移动（`O(1)` 索引跳转）；`Shift+↑` / `Shift+↓` 范围连选
- `←` / `→`：折叠/返回父目录，或展开目录
- `Enter`：展开目录或用默认程序打开文件
- `Space`：快速切换选中项的 `@` 添加状态
- `Ctrl+A`：全选当前可见项
- `Esc`：关闭菜单 / 清空多选并退出多选模式

---

## 开发与构建 / Development

如需修改源码（`src/ui/` 或 `src/server/`），执行以下零依赖脚本即可重新语法校验并打包 `dist/ui.html`：

```bash
node scripts/build.mjs
```

---

## 隐私说明 / Privacy

- 插件完全在本地运行，**零遥测、零外部网络请求**。
- 运行时记录的工作区映射独立保存在 `~/.gemini/antigravity/plugin_data/quick-files/`，不会写入插件源码目录，也不会随代码分享或上传。

---

## 开源协议 / License

[MIT](./LICENSE) © [爱摸鱼的喵喵](https://github.com/hexin1997)
