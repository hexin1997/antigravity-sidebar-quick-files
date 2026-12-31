# Changelog

All notable changes to **Quick Files** (`quick-files`) are documented in this file.

## [1.6.1] — 2026-12-31

### Added
- **Handle-free automatic directory refresh**: Detects file/folder additions, deletions, and renames (including case-only renames on Windows) across the workspace root, expanded subfolders, and search results (~0.5s background cadence plus immediate checks on hover/focus) using nanosecond `stat` caching + `readdir` signatures — without `fs.watch()` handles that lock folders on Windows.
- **Anti-misclick interaction freeze**: Defers background tree updates while pressing a row (`pointerdown`), during the `400ms` double-click grace window after `pointerup`, and while the right-click context menu is open, eliminating layout-shift misclicks.

### Fixed
- Removed abrupt full-refresh triggers on `window.focus` that could shift rows mid-click.
- Added instant ghost-row cleanup when opening or revealing a file that was just deleted (`ENOENT`).
- Fixed a rendering omission when an expanded subfolder was deleted on disk and automatically collapsed.

## [1.6.0] — 2026-12-29

### Added
- **Full English / Chinese UI localization**: Automatically adapts to `hostContext.locale` (or `navigator.language`) and updates live on `host-context-changed`, including native Windows/macOS folder-picker prompts.
- **Official Marketplace readiness**:
  - Added `$schema` reference (`https://antigravity.google/schemas/v1/plugin.json`) and English metadata (`displayName`, `description`, `suggestedPrompts`) to `plugin.json`.
  - Localized all 11 MCP tool definitions, resource metadata, and server error messages to English.
  - Promoted English `README.md` as the repository/Marketplace default with a top-level switcher to `README.zh-CN.md`.
  - Added `SECURITY.md` (zero-telemetry, workspace confinement, and full subprocess inventory) and `CHANGELOG.md`.

### Improved
- Entering multi-select mode when only a single folder is highlighted now clears that highlight instead of unexpectedly checking all of its descendants (single-selected files remain selected).
- Directory-not-found recovery regex now handles both English and Chinese error messages cleanly.

## [1.5.6] — 2026-12-27

### Fixed
- Fixed fresh-install workspace dropdown (`#wsMenu`) closing during the `250ms` empty-workspace poll cycle.
- Improved ungrouped conversation handling: excluded home/system/plugin directories from auto-discovery, fixed `conversationMapped` detection for `promptSeq`-only records, and accepted `args.conversationId` in workspace add/pick/select handlers.
- Added an "Enter path manually" button directly in the empty state and auto-detected local `agentapi` binaries (fast-skipping when `ANTIGRAVITY_LS_ADDRESS` is absent).

### Changed
- Replaced all preview screenshots with fully sanitized synthetic `DemoProject` 16:9 showcase cards and added bilingual student/indie-developer Star callouts.

## [1.5.4] — 2026-12-27

### Added
- Initial public open-source release with automatic workspace tracking, right-click `@` path mentions, tri-state checkbox multi-select, OS default-app opening, Explorer/Finder reveal, search highlighting, rich SVG file icons, virtual scrolling, and zero third-party dependencies.
