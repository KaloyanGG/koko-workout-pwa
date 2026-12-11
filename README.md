# Koko Workout Log — source mirror
Mobile-first workout logging PWA in HTML/CSS/JavaScript with a Cloudflare Worker API proxy.

## Source layout
- `public/` — editable frontend and PWA assets
- `worker/index.js` — server-side sync API proxy
- `apps-script/Code.gs` — Google Sheets web app backend
- `scripts/build.py` — deterministic build (`python scripts/build.py`)
- `dist/` — authored static files in early versions; generated output is omitted in later versions.

This public repository is a privacy-safe mirror of the deployed source. Real workout data and private spreadsheet identifiers are replaced with examples/placeholders. Actual runtime configuration is stored separately on the hosting platform. The Google Apps Script backend source is mirrored in `apps-script/`; deployment is managed separately in Google Workspace. Set your own data and configuration before deploying; do not commit credentials.

Changes here are not automatically deployed to ChatGPT Sites. The deployed source is maintained separately and application updates can be mirrored to this repository.
