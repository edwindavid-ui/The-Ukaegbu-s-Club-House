# Responsive UX, security and scale readiness

Updated: 2026-12-27

## Changes in this release candidate

- The appearance panel is viewport-fixed rather than absolutely positioned inside the top-bar flex row. It has a bounded width, internal scrolling, safe-area offsets and a controlled background scrim, preventing it from pushing or covering the page layout.
- Appearance controls are now connected to persisted preferences: Classic / Meadow / Lavender themes; Compact / Standard / Large type scale; Rounded / Editorial / System font families; Classic / Soft / Minimal icon treatments.
- Typography uses a root scale and fluid type sizes, with wrapping and balanced headings to reduce clipping across narrow screens and tablets.
- Bottom navigation continues to follow scroll velocity, remains minimisable, and becomes visually quieter after scrolling stops. Focus and hover restore its prominence.
- Responsive CI now covers iPhone SE, standard iPhone, iPhone XS Max, compact and large Android viewports, iPad portrait/landscape, laptop, desktop and wide desktop. It checks horizontal overflow, appearance-panel bounds and font-scale activation.

## Security review

Existing safeguards confirmed in source and CI:
- Same-origin account mutations, HttpOnly/Secure/SameSite=Strict session cookies, short-lived signed access tokens, rotating refresh secrets, server-side session revocation and constant-time secret comparisons.
- Passwords use PBKDF2-HMAC-SHA-512 with a separately stored pepper; the pepper and JWT signing key are required and length-checked.
- Parameterized Neon SQL queries, bounded request bodies, API rate limits, request IDs, security headers and a restrictive Content Security Policy.
- Dependency checks run `npm audit --audit-level=high` and Python `pip-audit --strict`; backend security tests run in CI.

Security items that still require operational verification rather than a source-only claim:
- Confirm Cloudflare WAF managed rules, bot controls, zone-level rate-limit rules and alerting are enabled on the production zone.
- Confirm Neon pooled connection limits, backup/PITR settings, least-privilege database credentials and production access controls.
- Schedule an external penetration test and verify CSP against all live media/embed sources before tightening inline-style allowances.
- Review dependency audit output at each release; a clean audit today does not prove future dependency safety.

## Capacity and asynchronous work

The public site is served by Cloudflare Workers Static Assets and an edge Worker. The private FastAPI Worker is reached over a Cloudflare Service Binding. Cloudflare distributes Worker execution across its edge network; the private Worker is not a single VM that must be manually load-balanced.

The synchronous tutor, speech and voice-chat endpoints must remain synchronous because learners wait for their answers. Putting those requests behind a queue would add latency and change the product interaction. Queues are appropriate for non-interactive side effects such as analytics, audit-event delivery, notification fan-out or deferred maintenance. A queue is not declared in production configuration today, and no consumer is deployed. It must not be claimed as active until the queue, producer binding, consumer, dead-letter queue, idempotency and monitoring are provisioned and load-tested.

A claim that the app supports 1,000+ concurrent active users requires a controlled load test against production-like Gemini quotas, Neon pool limits, Worker CPU/request limits and rate-limit behaviour. Current CI validates builds, dependency audits, backend security tests and browser layouts; it is not a 1,000-user load test and does not establish a concurrency capacity number.

## CI/CD

The repository already has separate build/type-check, frontend responsive/performance, and Cloudflare deployment workflows. The deployment workflow rebuilds and retests the exact commit, deploys the private FastAPI Worker before the public Worker, then checks health/readiness and exercises registration, login, refresh, logout, progress, tutor, speech and chess endpoints. A successful workflow is required before production is considered updated.
