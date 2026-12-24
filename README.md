# The Ukaegbu’s Club House

A mobile-first, child-friendly learning clubhouse for two age bands: Little Explorers (5–7) and Young Inventors (9–12). Built with plain HTML, CSS and JavaScript. No build step, account requirement, analytics tracker or visitor-facing AI.

## Project files
- `index.html` — page structure and navigation.
- `styles.css` — responsive visual design and interaction styles.
- `app.js` — activities, quizzes, progress and local interactions.
- `content.js` — dated encyclopedia content packs and rotating fun facts.
- `wrangler.jsonc` — Cloudflare Workers Static Assets configuration.
- `.assetsignore` — excludes repository internals and temporary build files from public assets.

## Content publishing workflow
Add new entries to `CONTENT_PACKS` in `content.js`. Keep each entry's `id` unique and provide `title`, `topic`, `emoji`, `age`, `summary`, `body`, `fact`, `question`, `answer`, `correct` and `source`. For a new collection, append a dated pack with a new semantic version. Add rotating fact objects to `FUN_FACTS`. Commit to `main`; the connected Cloudflare Workers Build deploys the updated static site. The currently published content remains available until a new deployment succeeds.

## Privacy and progress
Progress is stored in localStorage on the current browser/device only. No child profile or progress is sent to a server. Clearing browser storage or changing devices will not transfer progress. A reset control is available in the Family Corner.

## Local preview
Open `index.html` in a modern browser. For local development, a static server is recommended, for example `python -m http.server 8000`.

## Cloudflare deployment
This repository is configured for Cloudflare Workers Builds with Static Assets. The Worker name in `wrangler.jsonc` must match the Worker name selected in Cloudflare. The deploy command is `npx wrangler deploy`; leave the build command empty. Static assets are served from the repository root.
