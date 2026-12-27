# The Ukaegbu’s Club House

## Using the Club House

See the [comprehensive user guide](docs/USER_GUIDE.md) for age-group navigation, lessons, 3D controls, the learning guide, games, parent overview, accessibility, privacy and troubleshooting. The guide also explains how to download the latest phone and desktop screenshots from the responsive QA artifact.

A React, TypeScript and Three.js learning world for children aged 5–7 and 9–12. The learning experience includes age-banded lessons, an encyclopedia, discovery activities, stories and games.

## Production architecture

The application is hosted entirely on Cloudflare. The AI request path has one clear owner:

1. **Browser:** calls same-origin `/api/*` endpoints. The browser never receives the Gemini API key.
2. **Public TypeScript Worker:** serves static assets, checks same-origin requests, applies Cloudflare rate limits, assigns request IDs and forwards API requests through a private Service Binding. It contains no Gemini client, prompt orchestration, transcription, TTS or AI fallback implementation.
3. **Private Python FastAPI Worker:** owns the learning API and all Gemini model calls. It is deployed with `workers_dev: false` and `preview_urls: false`, so the public Worker reaches it through the Service Binding.
4. **Google Gemini API:** receives requests from FastAPI using the key forwarded internally by the public Worker.

This avoids two competing Gemini implementations and avoids maintaining two separate rate limiters.

## API routes

| Public route | Private FastAPI route | Purpose |
| --- | --- | --- |
| `POST /api/tutor` or `/api/v1/tutor` | `POST /api/v1/tutor` | Age-aware text tutor with lesson context and conversation history |
| `POST /api/voice` or `/api/v1/voice` | `POST /api/v1/voice` | Gemini text-to-speech; returns WAV audio |
| `POST /api/voice-chat` or `/api/v1/voice-chat` | `POST /api/v1/voice-chat` | Audio question, Gemini answer and generated speech |
| `POST /api/chess-opponent` or `/api/v1/chess-opponent` | `POST /api/v1/chess-opponent` | Selects a move only from the supplied legal move list |
| `GET /api/health` | `GET /health` | Checks whether the private FastAPI service can be reached |
| `GET /api/ready` | `GET /health` | Checks FastAPI, Gemini-key availability and rate-limit configuration |

The legacy and versioned public route forms are aliases to the same FastAPI handlers. FastAPI normalizes errors to a consistent JSON shape: `{"error":"..."}`.

**Live voice/WebSocket is not enabled in this deployment.** The API reports this explicitly. Push-to-talk voice questions use the supported `/api/voice-chat` endpoint instead. The frontend's separate Live Chat control still needs to be hidden or disabled in a later frontend pass.

## Parent account storage

Parent registration, sign-in, refresh-token rotation and logout use Neon PostgreSQL. The public TypeScript Worker accesses Neon through the `@neondatabase/serverless` HTTP driver; it does not use Cloudflare D1 for account data.

The Neon schema is maintained in `migrations/0001_auth.sql`. The deployment workflow applies this migration and installs the connection string as the Worker secret `DATABASE_URL`.

Add these GitHub Actions repository secrets before deploying:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `NEON_DATABASE_URL` (the pooled connection string for the production Neon branch)

Do not commit the connection string or paste it into source files. The `/api/ready` endpoint performs a live PostgreSQL connectivity check; a configured string alone is not considered a healthy database connection.

## Secrets and Cloudflare configuration

The existing `GEMINI_API_KEY` Cloudflare Worker secret belongs on the public Worker `the-ukaegbu-s-club-house`. The gateway forwards it to FastAPI only over the private Cloudflare Service Binding using the internal `X-Internal-Gemini-Key` header. The browser, static assets and GitHub repository never receive the key.

No second Gemini key, `FASTAPI_API_URL`, Render service, or `FASTAPI_PROXY_SECRET` is required for this Cloudflare Service Binding architecture.

The root `wrangler.jsonc` defines:
- Static asset binding `ASSETS`.
- Cloudflare rate-limit binding `API_RATE_LIMITER`.
- Private service binding `FASTAPI` to `ukaegbu-club-house-fastapi`.

The Python Worker configuration is in `backend/wrangler.jsonc`. Its runtime dependencies are defined in `backend/pyproject.toml`.

GitHub Actions deployment requires these repository Actions secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The Gemini key is not required in GitHub Actions.

## Local development

Frontend:

```sh
npm ci
npm run dev
npm run build
```

Private FastAPI Worker:

```sh
cd backend
uv sync --group dev
GEMINI_API_KEY=your_key uv run pywrangler dev
```

For local end-to-end development, configure the local public Worker with a Service Binding to the local Python Worker and a local `GEMINI_API_KEY`. Do not commit real keys.

## Frontend stack

- React 19, TypeScript and Vite.
- Three.js, React Three Fiber and Drei for the 3D learning world.
- Phaser 3 for the property-trading board.
- `chess.js` for legal chess moves.
- Motion for interface transitions.

## Learning content and game scope

- The encyclopedia and lesson library provide starter content across multiple subjects and age bands.
- Content is curriculum-informed, not yet a complete audited mapping of every NERDC and UK curriculum objective. A qualified teacher should review coverage, progression, reading level and factual accuracy before the site is described as fully curriculum-aligned.
- Property Quest is a simplified Nigerian property-trading game, not the official Monopoly ruleset.
- The chess UI uses `chess.js` for legal move enforcement. The server-side opponent can choose only from legal moves supplied by the browser.
- The Scrabble-style activity is a practice game, not a complete official Scrabble implementation.

## Safeguarding and privacy

- No child account is required. Learning progress is stored in browser local storage.
- AI requests are sent only when a learner actively asks a question or requests speech.
- Do not enter children's names, addresses, school details, phone numbers, passwords or other identifying information.
- Voice use should be approved by a parent or guardian. The browser requests microphone access only after the learner starts a recording.
- Gemini free-tier access, model availability and quotas depend on the Google AI Studio project. A successful Cloudflare deployment does not guarantee that Google's API key has access to every model or has remaining quota.
- The backend logs request IDs, route, status and model-level failure codes; it does not log learner prompts, audio or credentials.

## Reliability and security boundaries

- Cloudflare is the only production host.
- The public Worker is the only internet-facing API gateway.
- The private FastAPI Worker is reached by Service Binding, not a public URL.
- Cloudflare rate limiting is the single edge rate-limit authority; the private service enforces schema and request-size validation.
- Gemini calls use bounded timeouts and return normalized client errors.
- The Python Worker does not contain a second in-memory rate limiter, and the TypeScript Worker does not contain a second Gemini implementation.
- Kubernetes, queues, databases, multi-region routing and other distributed-system components are not introduced until product traffic and requirements justify them.

## CI and deployment

GitHub Actions builds and type-checks the frontend, installs Python dependencies with `uv`, compiles the FastAPI source and runs backend security/contract tests. A successful build triggers deployment of the private FastAPI Worker first, followed by the public TypeScript Worker.
