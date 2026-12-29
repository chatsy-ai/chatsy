# CHANGELOG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## Changelog Categories

- `BREAKING` for breaking changes.
- `Added` for new features.
- `Changed` for changes in existing functionality.
- `Deprecated` for soon-to-be removed features.
- `Removed` for now removed features.
- `Fixed` for any bug fixes.
- `Security` in case of vulnerabilities.

---
## [Unreleased]

## [2.0.15] - 2026-12-28

### Removed
- (no issue) - The install counter `itwcw-package-analytics` is gone from the dependencies.

---
## [2.0.14] - 2026-04-01
### Changed
- Replace dynamic ID selector with static class for button hit-area pseudo-element
- Use `data-chatsy-id` attribute for instance identification instead of element ID

---
## [2.0.13] - 2026-03-30
### Fixed
- Chat button outer edge (box-shadow area) was not clickable — added ::before pseudo-element to extend hit area

---
## [2.0.12] - 2026-03-25
### Fixed
- Mobile iframe now uses fixed positioning with all edges pinned, matching Intercom's approach
- Lock body/html scroll when chat is open on mobile to prevent background page scrolling
- Use opacity-only animation on mobile instead of scale transform (iOS Safari rendering issues)
- Re-evaluate mobile/desktop styles on every open() to handle viewport resizes between opens
- Solid dark overlay on mobile to mask gaps from keyboard/toolbar
- Add touch-action: none on overlay to prevent scroll passthrough

### Added
- `npm run serve` script for testing on mobile devices over LAN
- Test page: URL switcher button, wrapping controls, configurable LOCAL_URL

---
## [2.0.11] - 2026-03-19
### Changed
- Delay `chatsy:open` postMessage by 300ms to ensure iframe is visible before sending
- Focus the iframe after sending the open event for better input focus handling

---
## [2.0.10] - 2026-03-19
### Added
- Send `chatsy:open` postMessage to iframe when chat opens, allowing embed to focus input and scroll to bottom

---
## [2.0.9] - 2026-03-15
### Changed
- Standardized test import to direct `require()` (no `.default` needed with prepare-package v2 footer)
- Added both ESM and CJS import examples to README
- Updated prepare-package to `^2.0.7`
- Fixed changelog version numbering

---
## [2.0.7] - 2026-03-14
### Changed
- Replaced custom esbuild `build.js` with `prepare-package` build system
- Build config now lives in `package.json` under `preparePackage` key
- Iframe URL construction uses `new URL()` instead of string concatenation

### Added
- Widget version is now passed to the embed iframe via URL params and `chatsy:init` postMessage

### Removed
- Deleted `build.js` (replaced by `prepare-package`)
- Removed `esbuild` dev dependency

---
## [2.0.5] - 2026-03-11
### Added
- Notification badge on chat button with spring entrance animation
- Periodic pop animation every 10s to draw user attention
- Badge auto-dismisses with scale-out animation when chat is opened

---
## [2.0.0] - 2026-03-11
### BREAKING
- Replaced `endUserId` option with rich `user` object (`id`, `firstName`, `lastName`, `email`, `photoURL`, plus arbitrary fields)
- Removed `data-end-user-id` and `data-api-url` script tag attributes from CDN auto-init
- Renamed `apiUrl` option to `_embedUrl` (internal/private)

### Added
- `user` option for passing user identity (id, name, email, photo, custom fields)
- `context` option for page metadata and tags
- `setUser()` method for updating user identity after initialization (e.g., post-login)
- Auto-collection of `page.url`, `page.referrer`, `page.title` into context
- Handle `chatsy:close` postMessage from embed (allows embed to request widget close)
- `API_URL` constant extracted as single source of truth

### Changed
- `chatsy:init` payload now sends `user` and `context` instead of `endUserId`
- Origin validation and iframe URL use `API_URL` constant with `_embedUrl` override
- README updated with new user/context configuration and `setUser()` documentation

---
## [1.0.0] - 2024-06-19
### Added
- Initial release of the project 🚀
