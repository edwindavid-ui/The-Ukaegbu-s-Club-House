# Club House performance and reliability

## Edge delivery and caching

- The app shell (`/` and HTML fallbacks) is revalidated rather than held at the edge, so a new release is not hidden behind a stale HTML document.
- Vite fingerprinted files under `/assets/` receive one-year immutable browser and Cloudflare CDN cache headers. Their URLs change when their contents change, making long-lived caching safe.
- Other successful static files receive a short browser cache and a longer CDN cache. API, health, readiness, tutor, voice and game responses remain `no-store`; child conversations and audio are never shared-cacheable.
- The Worker rejects oversized requests from `Content-Length` before buffering and enforces the same limit while streaming bodies without a declared length. Oversized streams are cancelled before the full body is accumulated.

## Rendering and game load

- Game worlds and 3D lesson models remain lazy-loaded; their Three.js code is not part of the initial app-shell download. The Three.js vendor chunk is only requested after entering a 3D world or model.
- Removing eager Three.js preloads reduced measured initial JavaScript transfer from about 400 KB gzip to about 122 KB gzip in the current local production build (roughly 69% less, including the liquid-glass interface dependency); the larger 3D renderer is downloaded on demand and then benefits from immutable edge caching.
- React Three Fiber canvases use demand rendering, low-power GPU preference, antialiasing off and a capped device-pixel ratio. Camera controls and game-state changes request new frames; idle scenes do not continuously redraw.
- Expensive real-time shadows, contact-shadow passes and the remote city HDR environment were removed. The game city no longer creates dozens of SDF text meshes for property names; the accessible property list supplies those labels when requested.
- The 225-cell Scrabble accessibility board and other accessibility grids are created only when their disclosure is opened, rather than being mounted in the DOM for every game session.
- The chess opponent uses a small local legal-move evaluator. A move no longer makes a paid/remote Gemini request, so chess remains playable during API latency or temporary network failure.
- The liquid-glass navigation and guide use one shared optics configuration and restrained blur layers. The floating guide and bottom navigation remain mounted at the app shell, avoiding repeated assistant initialization as learners move between pages.
- Lesson dictionary lookups run only after explicit submit, cache successful word entries locally for 24 hours, and fetch IPA from Wiktionary only when the dictionary entry omits it. Recorded pronunciations are played on demand; browser speech synthesis is the fallback. Oxford Learner’s Dictionaries is linked for its own licensed entry rather than misrepresenting third-party dictionary data as Oxford content.
- 3D lesson models are split from the app shell and only mounted for supported lessons. The video library embeds verified child-focused explainers in a privacy-enhanced YouTube player, lazy-loads the iframe and gives the learner a specific viewing task.

## Database and payload guidance

The current FastAPI service does not connect to a database and exposes no database-backed list/detail endpoints. Therefore there are no N+1 queries, table scans, indexes or pagination paths to tune today. Do not add a database or fake query cache to solve a problem that does not exist. If persistent profiles or content are introduced later, batch related reads, select only required columns, paginate lists, index actual filter/join columns and measure query plans before adding caches.

The AI endpoints are POST requests with child-specific prompts, history and/or audio. They deliberately remain uncached. The gateway and FastAPI enforce request-size limits; the browser only sends the question/context/history required by each feature. Cloudflare handles supported HTTP response compression for static assets; hashed assets are cacheable at the edge, while dynamic child data is not.

## Checks to run

- `npm ci --no-audit --no-fund && npm run build`
- `uv sync --group dev && uv run pytest -q test_security.py` from `backend/`
- Smoke-test the Worker asset headers: hashed JS/CSS should be `public, max-age=31536000, immutable`; `/` should be `no-cache`; every `/api/*` response should be `no-store`.
- On a mobile device, inspect frame pacing and GPU memory on a long game session; desktop emulation cannot substitute for physical-device profiling.

- 3D scene labels use lightweight main-thread canvas textures rather than a Blob-backed text worker. The Content Security Policy keeps script execution and workers restricted to same-origin sources.
