# ASCEND 3.0

ASCEND is a responsive, local-first personal development app with dedicated spaces for routines, skincare, grooming, style, wellness, progress, goals, products, settings, and an optional secure AI assistant.

## Run locally

```powershell
node server.mjs
```

Open `http://localhost:4173`.

## Enable real AI

The UI does not fake AI responses. The server enables `/api/ai` only when an API key is configured server-side.

```powershell
$env:OPENAI_API_KEY="your-key"
$env:OPENAI_MODEL="gpt-4.1-mini" # optional
node server.mjs
```

The key is never sent to browser JavaScript. The server validates messages, limits requests to 10/minute/IP, and only includes saved preferences when **Remember preferences** is enabled. For deployment, run this route as a serverless/API function with environment variables; GitHub Pages alone cannot securely host it.

## Data and migration

- Main key: `ascend-progress-v1` (versioned; never silently removed).
- Existing `ascend-progress-v1` data is merged safely.
- Previous `pulse-home-training-v1` profile, program, history, favorites, and settings are retained under Wellness on first migration.
- Export a JSON backup from Progress or Settings; import validates basic format before replacing ASCEND state.
- Original source is preserved in `backup-before-ascend-3.0-2026-12-10/`.

## Photo analysis

Photo analysis is deliberately unavailable until a secure, consent-based vision endpoint is deployed. ASCEND does not upload, retain, or pretend to analyze images. Any future implementation must disclose the external processor and delete temporary image data.
