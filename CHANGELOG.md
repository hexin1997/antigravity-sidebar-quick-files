# Changelog

All notable changes to **Quick Files** (`quick-files`) are documented in this file.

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
