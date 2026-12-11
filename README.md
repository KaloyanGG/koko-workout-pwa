# Koko Workout Log

Mobile-first workout logging PWA, built with vanilla HTML/CSS/JavaScript and a Cloudflare Worker API proxy.

## Source
- `public/` — editable frontend and PWA assets
- `worker/index.js` — server API proxy
- `scripts/build.py` — deterministic build (`python scripts/build.py`)
- `dist/` — deployable output (generated)

The app is deployed separately on ChatGPT Sites. Server-side secrets `SYNC_TOKEN` and `SYNC_URL` are configured on the hosting platform, not in this repository. The Google Apps Script backend is managed separately in Google Workspace.

This repository mirrors the published project; changes pushed directly here are not automatically deployed to ChatGPT Sites.
