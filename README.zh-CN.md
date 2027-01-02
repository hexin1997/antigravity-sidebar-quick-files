# 文件快选 (Quick Files) — Antigravity 侧边栏增强文件浏览器

<p align="left">
  <a href="./README.md">English</a> | <strong>简体中文</strong>
  &nbsp;·&nbsp; <code>v1.6.2</code>
  &nbsp;·&nbsp; <a href="./LICENSE">MIT License</a>
  &nbsp;·&nbsp; Zero Dependencies
  &nbsp;·&nbsp; <a href="./SECURITY.md">安全说明</a>
  &nbsp;·&nbsp; <a href="./CHANGELOG.md">更新日志</a>
</p>

专为 **Google Antigravity** 打造的零依赖 **MCP App** 侧边栏文件浏览器插件。解决原生文件面板右键功能单一的痛点，提供自动跟随对话工作区、右键一键 `@` 添加/取消、发消息后自动清空 `@` 列表、三态复选框批量多选、双击默认应用打开、**中英文界面自动适配**与虚拟滚动大目录浏览体验。

<p align="center">
  <img src="docs/images/01-hero-overview.png" width="100%" alt="文件快选 (Quick Files) 总览：自动跟随对话工作区、右键一键 @ 与发后清空、三态复选框批量多选、零依赖纯本地开源" />
</p>

---

## 功能预览

<p align="center">
  <img src="docs/images/02-right-click-and-batch.png" width="100%" alt="右键一键 @ 添加 / 取消与三态复选框批量多选" />
</p>

<p align="center">
  <img src="docs/images/03-workspace-and-search.png" width="100%" alt="多对话工作区自动跟随与实时搜索高亮" />
</p>

<p align="center">
  <img src="docs/images/04-dark-mode-and-install.png" width="100%" alt="深浅色主题自适应与 30 秒上手安装" />
</p>

---

## 核心特性

- **中英文界面自动适配**：自动跟随宿主语言（`hostContext.locale` / `navigator.language`），在中文与英文界面之间无感切换所有按钮、菜单、提示语与系统选目录弹窗。
- **自动跟随对话工作区**：自动识别 Antigravity 当前对话（含历史对话兜底，支持高达 `2,000` 条对话映射）并秒切目录；临时手动切去其他文件夹仅作当前浏览与添加，切换对话或工作区后自动收起下拉面板并恢复当前对话对应目录。悬停下拉目录项可点击右侧 `×` 移除不再使用的记录（不删除本地文件）。
- **目录变更自动刷新与防误触保护**：约 0.5 秒无句柄自动检测根目录、已展开子目录及搜索结果的新增、重命名与删除（鼠标移入或切回窗口即时检测，不使用 `fs.watch` 避免占用 Windows 文件夹句柄）。按下鼠标、双击保护期及右键菜单打开期间自动冻结行位防止跳行误点，误点已删幽灵项时也会立即清理。
- **右键 `@` 添加 / 取消（轻量路径引用）**：右键文件或文件夹 → `@ 添加到当前对话`（已添加后自动变为 `取消 @ 添加`）。通过 SEP-1865 `ui/update-model-context` 传入轻量绝对路径 + 相对路径引用，不塞正文、不占上下文，跨目录临时添加亦可直达。
- **发送消息后自动清空 `@` 列表**：通过官方 `PreInvocation` Hook 精确跟踪顶层对话发言轮次，每发出一条消息自动清空右侧已 `@` 胶囊与绿色标记（避免下一轮重复带入旧文件）。内置时间戳防竞态（不误清发送后刚新加的文件），工具调用续轮与子代理均不误触发。
  > 说明：受限于宿主与 MCP Apps 单向协议，发送前直接在对话框胶囊上点 `×` 不会反向通知插件；取消发送前已添加的项请点击右侧栏顶部 `@文件名 ×` 胶囊或右键选「取消 @ 添加」。
- **默认程序打开与系统定位**：双击文件（或按 `Enter`）直接调用系统默认程序打开（无关联程序时自动弹出 Windows「打开方式」对话框，内置防连点保护）；右键支持「打开文件所在位置」与 UTF-8 安全「复制完整路径」。
- **单选 / 多选分离与三态复选框**：
  - 无论单选还是多选模式，**左键点击文件夹仅展开/折叠，不会误全选**。
  - 当仅高亮某个文件夹时点击顶部「多选」按钮，会自动清空该文件夹高亮，避免意外全选其子文件。
  - 点击文件夹前面的**复选框**才全选/取消其下文件；琥珀色 `−` 为部分选中，蓝色 `✓` 为全部选中。
  - 多选模式下折叠文件夹**保留**其下已勾选项；右键未勾选项仅弹出单项菜单，不破坏现有勾选。
  - 支持顶部多选按钮、`Ctrl+Click`、`Shift+Click` / `Shift+↑↓`、`Ctrl+A`。
- **高效搜索与 `@` 胶囊定位**：`Ctrl+F` 或 `/` 聚焦搜索框（关键词高亮）；搜索模式下**单击文件夹**直接跳转并在目录树中展开（内置 `350ms` 防误折保护）；点击顶部 `@` 胶囊自动展开嵌套目录、居中定位并短暂高亮该文件。
- **丰富矢量图标与大目录流畅度**：内置 Word、PPT、Excel、CSV、PDF、LaTeX、Jupyter Notebook、科研数据、压缩包、代码、媒体等独立 SVG 图标；单目录上限 `5,000` 项 + 虚拟滚动渲染 + `O(1)` 方向键导航，数千文件依然丝滑。
- **零外部依赖**：仅依赖本机 Node.js 内置模块，内置打包成品 `dist/ui.html`，无需 `npm install`。

---

## 安装方式

### 前提条件
- 本机已安装 **Node.js**（建议 18+，且已在系统 `PATH` 中，终端运行 `node -v` 可输出版本号）。
  - *macOS 提示*：如果通过 Homebrew/nvm 安装 Node.js 且从 Finder 启动 Antigravity 时找不到命令，请确保 `node` 已链接至系统默认路径（如 `/opt/homebrew/bin/node` 或 `/usr/local/bin/node`）。首次访问桌面/文稿/下载目录时可能会弹出 macOS 文件访问授权提示。

### 方式一：`agy` CLI 一键安装（推荐）

```bash
agy plugin install https://github.com/hexin1997/antigravity-sidebar-quick-files.git
```

### 方式二：下载 Release 安装包，发给 Antigravity AI 自动安装

1. 前往 [Releases 页面](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases/latest) 下载最新的 **`quick-files-v1.6.2.zip`**。
2. 将下面这段话（替换为压缩包真实路径）发给 Antigravity AI：

> 帮我把 `这里换成 quick-files-v1.6.2.zip 的完整路径` 安装为 Antigravity 全局插件：
> 1. 解压到全局插件目录 `~/.gemini/config/plugins/quick-files/`（Windows 为 `%USERPROFILE%\.gemini\config\plugins\quick-files\`），确保该目录下直接就是 `plugin.json`（不要多套一层 `quick-files` 文件夹）；
> 2. 检查一下我电脑是否安装了 Node.js（`node -v`）；
> 3. 不要修改 `config.json`。

### 方式三：手动解压安装

将 `quick-files-v1.6.2.zip` 中的**全部内容**直接解压到 Antigravity 全局插件目录：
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

安装完成后重启 Antigravity（或刷新插件列表），在对话右侧面板顶部点击 **`+` →「插件」→「Quick Files / 文件快选」** 即可打开使用。

---

## 平台支持

| 平台 | 支持情况 |
| :--- | :--- |
| **Windows** | 完整支持全部功能（包括原生文件夹选择弹窗、含逗号路径的 `SHOpenFolderAndSelectItems` 定位、`ShellExecute` 默认打开） |
| **macOS** | 完整支持全部功能（APFS 大小写规范化与 `/tmp` ↔ `/private/tmp`、NFD/NFC 搜索、`⌘` 快捷键、零 TCC 弹窗 `osascript` 选目录、`open -R` 在访达中显示、UTF-8 `pbcopy` 复制、POSIX `0755`/`0644` 安装包权限） |
| **Linux** | 支持文件浏览（含大小写敏感路径）、`@` 添加、默认打开、打开所在位置、复制完整路径（需安装 `xclip`）；「选择本地文件夹…」弹窗暂用自动收录或「手动输入路径…」替代 |

---

## 快捷键

| 按键 | 功能 |
| :--- | :--- |
| `Ctrl+F` / `⌘+F` / `/` | 聚焦搜索框（搜索态按 `Esc` 清空筛选） |
| `↑` / `↓` | 上下移动（`O(1)` 索引跳转）；`Shift+↑` / `Shift+↓` 范围连选 |
| `←` / `→` | 折叠 / 返回父目录，或展开目录 |
| `Enter` | 展开目录，或用系统默认程序打开文件 |
| `Space` | 快速切换选中项的 `@` 添加状态 |
| `Ctrl+A` / `⌘+A` | 全选当前可见项 |
| `Ctrl+Click` / `⌘+Click` | 切换多选（macOS 保留 `Control+Click` 原生右键行为） |
| `Esc` | 关闭菜单 / 清空多选并退出多选模式 |

---

## 安全与本地架构

本插件仅面向 **Antigravity 桌面端与 CLI 本地工作区**（本地 `stdio` MCP 与 Hook 不会同步到云端 Remote Agent）：

- **零遥测、零外部网络请求**：前端样式、脚本与图标全部内联打包至 `dist/ui.html`，构建脚本会自动阻断外部 `http(s)` 脚本/样式引用。
- **工作区边界校验**：所有目录读取、搜索、定位与默认打开均经 `isWithinRoot` + `realpathSync` 校验，防止符号链接穿越越界。
- **安全子进程调用**：Windows PowerShell 调用统一采用 `-NoProfile -STA -EncodedCommand` 并通过环境变量传参，杜绝路径特殊字符命令注入。
- **数据隔离**：运行时工作区记录仅保存在 `~/.gemini/antigravity/plugin_data/quick-files/`，绝不读写 `~/.gemini/config/config.json`。

完整子进程清单与漏洞反馈方式请参阅 [`SECURITY.md`](./SECURITY.md)。

---

## 开发与构建

如需修改源码（`src/ui/` 或 `src/server/`），执行以下零依赖脚本即可重新语法校验并打包 `dist/ui.html`：

```bash
node scripts/build.mjs
```

---

## 更新日志

### v1.6.2（2027-01-03）
- **macOS 原生深度适配**：改用纯 AppleScript `on run argv`（零 `Finder`/`System Events` TCC 自动化弹窗）实现选目录弹窗并延长超时至 5 分钟；完善访达显示（`open -R` 与根目录 `/`）及默认程序打开（检测退出码与 `-10814` 未关联提示）；`pbcopy` 显式补全 UTF-8 环境变量并防 `EPIPE` 崩溃；补充苹果生态字体、触控板防回弹、`Icon\r` 隐藏与 Apple 文件图标；界面文案与快捷键按平台自适应（`在访达中显示`、`~/Projects/MyApp`、`⌘+F` / `⌘+A` / `⌘+Click`，保留 macOS 原生 `Control+Click` 与输入框 `Ctrl+F`）。
- **macOS 文件系统与路径缺陷修复**：引入 `fs.realpathSync.native` 规范化 APFS 路径大小写，修复 `/tmp` ↔ `/private/tmp` 越界误判并保持符号链接安全校验；搜索与高亮增加 NFC 归一化（兼容 macOS NFD 文件名如 `café`）；修复 POSIX 根目录 `/` 与含反斜杠文件名处理；支持 `~` 展开、去引号、`file://` 解码与转义还原；扩展 macOS 系统兜底目录排除并校验 `agentapi` 可执行权限与 `~/Applications` 路径。
- **跨平台打包与细节完善**：为入口脚本补齐 `#!/usr/bin/env node` 与 LF 换行符；关闭右键菜单时同步清理 `treePointerDown` 状态；Release ZIP 写入标准 Unix 权限位（脚本 `0755`，其余 `0644`）。

<details>
<summary>查看更早版本（v1.6.1 · v1.6.0 · v1.5.6 · v1.5.4）</summary>

- **v1.6.1（2026-12-31）**：新增无句柄目录自动刷新（约 `0.5s` 检测与悬停/聚焦即时检测，不使用 `fs.watch()` 锁死文件夹）与防误触交互冻结（按下鼠标、`400ms` 双击保护期、右键菜单打开期间暂存更新）；移除 `window.focus` 强制全量刷新；支持已删幽灵项即时清理并修复已展开子目录被删未重绘的问题。
- **v1.6.0（2026-12-29）**：完整中英文界面自动适配与实时切换、按官方市场标准完善 `plugin.json` Schema 与英文元数据、默认英文 `README.md` 与 `README.zh-CN.md`、新增 `SECURITY.md` 与 `CHANGELOG.md`、优化仅高亮文件夹进入多选时的误勾选问题，并完善中英双语目录不存在恢复逻辑。
- **v1.5.6（2026-12-27）**：修复首次安装空工作区轮询导致下拉菜单自动收起的问题、改进未分组对话绑定与本地 `agentapi` 自动探测、空状态新增「手动输入路径」按钮、替换为 4 张脱敏 `DemoProject` 16:9 展示图并补充求 Star 文案。
- **v1.5.4（2026-12-27）**：首个开源发布版本，包含自动跟随对话工作区、右键 `@` 添加/取消、三态复选框批量多选、默认程序打开、资源管理器/访达定位、搜索高亮、SVG 矢量图标、虚拟滚动与零第三方依赖。

</details>

完整记录见 [`CHANGELOG.md`](./CHANGELOG.md)，各版本双语发布说明与安装包见 [GitHub Releases](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases)。

---

## ⭐ 支持项目

> [!TIP]
> 作者是一名学生 & 个人开发者，您的 **Star ⭐** 对我非常重要，也是我持续维护和迭代的最大动力！如果 **文件快选 (Quick Files)** 让你的 Antigravity 使用体验顺手了不少，欢迎点击右上角点亮一颗 **Star ⭐**，也欢迎提 Issue 反馈问题与建议，或分享给同样在使用 Antigravity 的朋友 🙌

---

## 开源协议

[MIT](./LICENSE) © [爱摸鱼的喵喵 (hexin1997)](https://github.com/hexin1997)
