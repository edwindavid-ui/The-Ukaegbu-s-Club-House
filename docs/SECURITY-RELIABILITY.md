# Security and reliability plan

This is a child-facing, public learning website with a stateless content frontend, a Cloudflare Worker gateway, and a small FastAPI service for Gemini. The controls below are deliberately proportionate to that architecture. Distributed databases, Kubernetes, queues, and multi-region failover are not added before the product has the workload and persistent data that justify them.

## Implemented in the repository

- **Edge/API gateway:** Cloudflare Worker is the only public path to the FastAPI AI service. The Worker adds a server-only shared secret; the FastAPI service rejects direct API requests without it using constant-time comparison.
- **Origin checks:** the Worker rejects cross-origin browser requests; FastAPI separately checks the exact configured origin allowlist. CORS is not treated as authentication.
- **Abuse and cost controls:** Cloudflare rate limits by source network and browser session; voice-chat requests consume more quota; live voice has a separate connection budget. AI routes fail closed when the distributed limiter is unavailable. FastAPI adds a per-process secondary limiter.
- **Input controls:** Pydantic schemas constrain age bands, text lengths and conversation history; request bodies have size caps; audio MIME types and base64 are validated; live audio packets, total bytes, duration and idle time are bounded.
- **Timeouts and resilience:** Gemini calls have explicit timeouts; the Worker AI fallback has a timeout; Gemini model selection has bounded retries with jitter and a short circuit-breaker cooldown. User-facing errors are generic.
- **Parent accounts:** D1-backed parent/guardian accounts use PBKDF2-HMAC-SHA256 password hashes, short-lived HS256 access JWTs, hashed rotating refresh tokens, revocable D1 sessions, Secure/HttpOnly/SameSite=Strict cookies, exact-origin checks, bounded JSON bodies and IP/email rate limits. The child learning experience remains public and does not ask children for identifying information. See [AUTHENTICATION.md](./AUTHENTICATION.md).
- **Privacy:** API responses are no-store; prompts, transcripts, audio and credentials are not included in structured request logs; the voice interface discloses Gemini free-tier data handling and asks a parent/guardian to approve microphone use.
- **Transport and browser security:** HTTPS is used at the public edge; HSTS, CSP, frame restrictions, MIME sniffing protection, referrer policy and a restrictive Permissions Policy are sent by the Worker and FastAPI.
- **Container:** FastAPI runs as a non-root user.
- **Delivery checks:** GitHub Actions type-checks and builds the frontend, compiles FastAPI, runs gateway security tests and audits Python dependencies. Cloudflare deployment runs only after the build/security workflow succeeds.

## Required account-side configuration

These are secrets/settings, not source-code changes:

1. Keep `GEMINI_API_KEY` as a secret on the public Cloudflare Worker.
2. The public Worker forwards the key only over its private `FASTAPI` Service Binding. The FastAPI Worker has `workers_dev` and preview URLs disabled; do not expose it through a public route.
3. In GitHub repository Actions secrets, set `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit and D1: Edit permissions) and `CLOUDFLARE_ACCOUNT_ID`. The deploy workflow provisions the D1 database and creates a persistent `AUTH_JWT_SECRET` Worker secret once. Without both Cloudflare secrets, deployment is skipped and a green build does not mean production changed.
4. Enable and review Cloudflare managed WAF rules and account-level DDoS protections. These zone/account controls cannot be switched on by a repository commit.

Never place Gemini or gateway secrets in Vite/frontend environment variables, browser storage, source code or public issue comments.

## Deliberately deferred until the product needs them

| Technology/control | Why it is not added yet | Trigger for adding it |
|---|---|---|
| Load balancer / multiple FastAPI replicas | One small free-tier service; no measured traffic need | Sustained concurrency or availability target requires multiple instances |
| Shared Redis limiter/session store | Cloudflare already provides distributed edge rate limits; FastAPI limiter is only a secondary local guard | Multiple service replicas need shared application state |
| Message queue, pub/sub, event-driven jobs, DLQ | Tutor, TTS and Live are request/response; no durable background jobs | Long-running media/content generation or reliable asynchronous workflows |
| Kubernetes, service discovery, Helm, Terraform | One Worker and one small API service; orchestration adds cost and operational burden | Multiple independently deployed services or infrastructure environments |
| Database pools, replicas, sharding, partitioning, leader election, distributed locks | No server-side user database or transactional business data exists in this learning build | Persistent multi-user progress, collaboration or high-volume writes are introduced |
| Saga/distributed transactions/idempotency keys | No multi-service state-changing transaction is currently exposed | Purchases, enrolments, saved server-side progress or other multi-step writes are introduced |
| Third-party OAuth / external IAM | Parent accounts currently use first-party email/password plus JWT; no Google/Microsoft OAuth credentials or identity provider are configured | A verified external identity provider and account-linking requirement are approved |
| SSE/long polling | WebSocket Live audio is the required interactive streaming channel | Server-pushed non-audio progress/status events need a separate channel |
| Read replicas, caching, autoscaling, error budgets/on-call | No persistent database or production SLO baseline yet | Usage and latency measurements justify them |

## Security review points

- WAF and DDoS settings must be verified in the Cloudflare account, not assumed from CSP or CORS.
- A browser parent-approval prompt is a consent reminder, not identity verification or a parental-control system.
- Do not collect a child's full name, address, school, phone number, passwords or other unnecessary identifying data.
- If HTML-rich lesson content is introduced, sanitize it before rendering; keep React's normal escaped text rendering for user and AI text.
- Before adding private parent dashboards or syncing learner progress, add explicit per-user authorization and data-isolation tests to every data route. Email verification and password-reset delivery are not implemented; do not treat account email as verified identity.
- Re-run dependency audits, API abuse tests and a focused penetration test before collecting persistent child data.

## Operational checks

- Watch Worker request IDs, rate-limit denials, Gemini fallback/circuit-breaker events, FastAPI 4xx/5xx rates and latency.
- Keep secrets separate between staging and production; rotate the gateway secret and Gemini key if exposed.
- Review p95/p99 response times before adding caching, queues, replicas or autoscaling.
- Keep deployment rollback available through Cloudflare Worker versions.
