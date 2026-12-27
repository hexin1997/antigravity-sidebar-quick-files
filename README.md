# 文件快选 (Quick Files) — Antigravity 侧边栏增强文件浏览器

<p align="left">
  <strong>简体中文</strong> | <a href="./README.en.md">English</a>
  &nbsp;·&nbsp; <code>v1.5.6</code>
  &nbsp;·&nbsp; <a href="./LICENSE">MIT License</a>
  &nbsp;·&nbsp; Zero Dependencies
</p>

专为 **Google Antigravity** 打造的零依赖 **MCP App** 侧边栏文件浏览器插件。解决原生文件面板右键功能单一的痛点，提供自动跟随对话工作区、右键一键 `@` 添加/取消、发消息后自动清空 `@` 列表、三态复选框批量多选、双击默认应用打开与虚拟滚动大目录浏览体验。

---

## 功能预览

<table>
  <tr>
    <th align="center">1. 侧边栏一键打开</th>
    <th align="center">2. 右键 <code>@</code> 添加 / 取消与快捷操作</th>
    <th align="center">3. 三态复选框与批量 <code>@</code></th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/images/01-open-entry.png" width="240" alt="从右侧面板 + -> 插件 -> 文件快选 打开" />
      <br /><sub>右侧面板点击 <code>+</code> → <b>插件</b> → <b>文件快选</b> 即可打开使用</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/02-context-menu.png" width="240" alt="右键动态切换取消 @ 添加、默认打开、打开位置与复制完整路径" />
      <br /><sub>智能单按钮切换 <code>@ 添加</code> / <code>取消 @ 添加</code>，支持默认程序打开、定位所在文件夹、复制完整路径及顶部胶囊跳转</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/03-multi-select.png" width="240" alt="多选模式、琥珀色部分选中复选框与批量 @ 胶囊" />
      <br /><sub>琥珀 <code>−</code> 部分选中 / 蓝色 <code>✓</code> 全选，折叠保留勾选，支持批量 <code>@</code> 与发消息后自动清空</sub>
    </td>
  </tr>
  <tr>
    <th align="center">4. 多工作区自动跟随与一键返回</th>
    <th align="center">5. 实时搜索高亮与文件夹直达</th>
    <th align="center">6. 深色主题自适应与丰富文件图标</th>
  </tr>
  <tr>
    <td align="center" valign="top">
      <img src="docs/images/04-workspace-switcher.png" width="240" alt="工作区下拉切换、一键返回当前对话工作区与移除记录" />
      <br /><sub>临时浏览其他目录后可一键「回到当前对话工作区」；悬停 <code>×</code> 移除记录不删本地文件，支持弹窗选目录或手动输入路径</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/05-search-highlight.png" width="240" alt="实时搜索匹配高亮与相对子路径显示" />
      <br /><sub><code>Ctrl+F</code> / <code>/</code> 瞬时筛选、黄色关键词高亮与子路径标注；搜索态单击文件夹直接跳转并展开目录树</sub>
    </td>
    <td align="center" valign="top">
      <img src="docs/images/06-dark-theme-icons.png" width="240" alt="原生深色主题自适应与 Word/PPT/Excel/CSV/PDF/LaTeX/Jupyter 等独立矢量图标" />
      <br /><sub>跟随宿主深浅色切换，内置 Word、PPT、Excel、CSV、PDF、LaTeX、Jupyter、数据、压缩包、代码等独立矢量图标</sub>
    </td>
  </tr>
</table>

---

## 核心特性

- **自动跟随对话工作区**：自动识别 Antigravity 当前对话（含历史对话兜底，支持高达 `2,000` 条对话映射）并秒切目录；临时手动切去其他文件夹仅作当前浏览与添加，切换对话或工作区后自动收起下拉面板并恢复当前对话对应目录。悬停下拉目录项可点击右侧 `×` 移除不再使用的记录（不删除本地文件）。
- **右键 `@` 添加 / 取消（轻量路径引用）**：右键文件或文件夹 → `@ 添加到当前对话`（已添加后自动变为 `取消 @ 添加`）。通过 SEP-1865 `ui/update-model-context` 传入轻量绝对路径 + 相对路径引用，不塞正文、不占上下文，跨目录临时添加亦可直达。
- **发送消息后自动清空 `@` 列表**：通过官方 `PreInvocation` Hook 精确跟踪顶层对话发言轮次，每发出一条消息自动清空右侧已 `@` 胶囊与绿色标记（避免下一轮重复带入旧文件）。内置时间戳防竞态（不误清发送后刚新加的文件），工具调用续轮与子代理均不误触发。
  > 说明：受限于宿主与 MCP Apps 单向协议，发送前直接在对话框胶囊上点 `×` 不会反向通知插件；取消发送前已添加的项请点击右侧栏顶部 `@文件名 ×` 胶囊或右键选「取消 @ 添加」。
- **默认程序打开与系统定位**：双击文件（或按 `Enter`）直接调用系统默认程序打开（无关联程序时自动弹出 Windows「打开方式」对话框，内置防连点保护）；右键支持「打开文件所在位置」与 UTF-8 安全「复制完整路径」。
- **单选 / 多选分离与三态复选框**：
  - 无论单选还是多选模式，**左键点击文件夹仅展开/折叠，不会误全选**。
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

### 方式一：`agy` CLI 一键安装（推荐）

```bash
agy plugin install https://github.com/hexin1997/antigravity-sidebar-quick-files.git
```

### 方式二：下载 Release 安装包，发给 Antigravity AI 自动安装

1. 前往 [Releases 页面](https://github.com/hexin1997/antigravity-sidebar-quick-files/releases/latest) 下载最新的 **`quick-files-v1.5.6.zip`**。
2. 将下面这段话（替换为压缩包真实路径）发给 Antigravity AI：

> 帮我把 `这里换成 quick-files-v1.5.6.zip 的完整路径` 安装为 Antigravity 全局插件：
> 1. 解压到全局插件目录 `~/.gemini/config/plugins/quick-files/`（Windows 为 `%USERPROFILE%\.gemini\config\plugins\quick-files\`），确保该目录下直接就是 `plugin.json`（不要多套一层 `quick-files` 文件夹）；
> 2. 检查一下我电脑是否安装了 Node.js（`node -v`）；
> 3. 不要修改 `config.json`。

### 方式三：手动解压安装

将 `quick-files-v1.5.6.zip` 中的**全部内容**直接解压到 Antigravity 全局插件目录：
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

安装完成后重启 Antigravity（或刷新插件列表），在对话右侧面板顶部点击 **`+` →「插件」→「文件快选」** 即可打开使用。

---

## 平台支持

| 平台 | 支持情况 |
| :--- | :--- |
| **Windows** | 完整支持全部功能（包括原生文件夹选择弹窗、含逗号路径的 `SHOpenFolderAndSelectItems` 定位、`ShellExecute` 默认打开） |
| **macOS** | 完整支持全部功能（支持大小写敏感路径、`osascript` 原生文件夹选择弹窗、`open -R` 定位、`pbcopy` 复制） |
| **Linux** | 支持文件浏览（含大小写敏感路径）、`@` 添加、默认打开、打开所在位置、复制完整路径（需安装 `xclip`）；「选择本地文件夹…」弹窗暂用自动收录或「手动输入路径…」替代 |

---

## 快捷键

| 按键 | 功能 |
| :--- | :--- |
| `Ctrl+F` / `/` | 聚焦搜索框（搜索态按 `Esc` 清空筛选） |
| `↑` / `↓` | 上下移动（`O(1)` 索引跳转）；`Shift+↑` / `Shift+↓` 范围连选 |
| `←` / `→` | 折叠 / 返回父目录，或展开目录 |
| `Enter` | 展开目录，或用系统默认程序打开文件 |
| `Space` | 快速切换选中项的 `@` 添加状态 |
| `Ctrl+A` | 全选当前可见项 |
| `Esc` | 关闭菜单 / 清空多选并退出多选模式 |

---

## 开发与构建

如需修改源码（`src/ui/` 或 `src/server/`），执行以下零依赖脚本即可重新语法校验并打包 `dist/ui.html`：

```bash
node scripts/build.mjs
```

---

## 隐私说明

- 插件完全在本地运行，**零遥测、零外部网络请求**。
- 运行时记录的工作区映射独立保存在 `~/.gemini/antigravity/plugin_data/quick-files/`，不会写入插件源码目录，也不会随代码分享或上传。

---

## ⭐ 支持项目

> [!TIP]
> 作者是一名学生 & 个人开发者，您的 **Star ⭐** 对我非常重要，也是我持续维护和迭代的最大动力！如果 **文件快选 (Quick Files)** 让你的 Antigravity 使用体验顺手了不少，欢迎点击右上角点亮一颗 **Star ⭐**，也欢迎提 Issue 反馈问题与建议，或分享给同样在使用 Antigravity 的朋友 🙌

---

## 开源协议

[MIT](./LICENSE) © [爱摸鱼的喵喵](https://github.com/hexin1997)
