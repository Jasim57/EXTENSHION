# Status67 Chrome Extension MVP

A Manifest V3 Chrome extension that helps users:
- Decode common dashboard warning lights
- Look up common OBD-II codes
- Assess urgency and recommended next action
- Visit the official Status67 website for UAE support

## UAE and privacy focus (v0.3.1)
- **Target country:** United Arab Emirates (UAE)
- **Bilingual UI:** English first, Arabic supported (RTL)
- **No data collection:** no analytics, no remote tracking, no personal data sent by the extension
- **No storage permission:** extension runs without `storage` permission

## Important for Codex PRs
This repository intentionally excludes binary assets (`.png`, `.zip`) so Codex PR creation works without the "Binary files are not supported" error.

If you want icons/zips later, add them directly on GitHub after merge.

## Load in Chrome
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder (`EXTENSHION`)

## Project structure
- `manifest.json` — Chrome extension manifest
- `popup.html` — extension popup UI
- `popup.css` — styling
- `popup.js` — tab/search/render logic + i18n
- `data/*.json` — local warning light and OBD datasets

## Notes
- No background/service worker required for MVP.
- Suitable for Chrome Web Store submission with UAE-focused positioning.
