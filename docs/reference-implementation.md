# Reference implementation map — The Ukaegbu’s Club House

This document records the two supplied references and distinguishes what is implemented from what would be premature or platform-managed. It is an engineering and design acceptance checklist, not a claim that every distributed-systems pattern is already running in production.

## Reference A — backend engineering vocabulary

The uploaded screen recording lists these terms. They are preserved here verbatim:

Rate Limiting; Caching; Load Balancing; Reverse Proxies; API Gateways; CI/CD; Docker; Kubernetes; Service Discovery; Circuit Breakers; Timeouts; Retries; Exponential Backoff; Idempotency; Message Queues; Pub/Sub; Event-Driven Architecture; Distributed Transactions; Saga Pattern; Dead Letter Queues; Cron Jobs; WebSockets; Long Polling; Server-Sent Events; Database Indexing; Query Optimization; N+1 Queries; Connection Pooling; Read Replicas; Sharding; Partitioning; Replication; Leader Election; CAP Theorem; Eventual Consistency; Optimistic Locking; Pessimistic Locking; Distributed Locks; Race Conditions; Deadlocks; Memory Leaks; Garbage Collection; Edge Caching; Cache Invalidation; Feature Flags; Blue-Green Deployment; Canary Releases; Rolling Deployments; Rollbacks; Health Checks; Liveness & Readiness Probes; Monitoring; Logging; Distributed Tracing; Metrics; Alerts; SLOs; SLIs; Error Budgets; Observability; Secrets Management; IAM; OAuth; Chaos Engineering; Cost Optimization; Cold Starts; Serverless Limits; Latency; Throughput; P99 Latency; Tail Latency; Network Partitions; Clock Skew; DNS; TCP vs UDP; HTTP/2 & HTTP/3; gRPC; Webhooks; API Versioning; Semantic Versioning; Infrastructure as Code; Terraform; Helm Charts; Build Caching.

### Applied to this Cloudflare Workers architecture

| Pattern | Current implementation / decision |
|---|---|
| Rate Limiting | Cloudflare Workers Rate Limiting binding. The browser sends an opaque local session ID; the key also includes the network address. Voice requests consume more quota than text requests. Cloudflare's built-in limiter is approximate and location-scoped, not a strict global quota. |
| Caching / Edge Caching / Cache Invalidation | Fingerprinted Vite assets are served through Cloudflare Assets at the edge. API and voice responses are `no-store`; changing a content bundle produces new asset hashes. |
| Reverse Proxies / API Gateways | The Worker is the single API entry point, validates same-origin requests, enforces payload limits, routes `/api/v1/*`, and serves the static SPA through the Assets binding. Legacy `/api/*` routes remain compatible. |
| CI/CD / Build Caching | GitHub Actions runs on every `main` push without `cancel-in-progress`; `npm ci` uses the committed lockfile and setup-node npm cache. TypeScript, Vite output and `dist/index.html` are checked. |
| Timeouts / Retries / Exponential Backoff | Gemini requests have an 8-second per-attempt timeout and retry transient failures with exponential backoff and jitter. Workers AI fallback calls have an 18-second guard. |
| Circuit Breakers | Repeated Gemini model failures open a short, isolate-local 20-second circuit; the independent Workers AI path continues to serve requests. This is deliberately not represented as a globally coordinated circuit breaker. |
| Health Checks / Liveness & Readiness Probes | `/api/health` reports service/provider configuration; `/api/ready` reports required Worker bindings. Both are cheap checks and do not spend an AI inference. |
| Logging / Monitoring / Observability | API responses emit structured logs with request ID, route, status and duration. Cloudflare Workers Logs/metrics remain the platform-level observability surface. |
| Secrets Management | `GEMINI_API_KEY` is read only as a Worker secret; it is never placed in the browser bundle. |
| API Versioning | The companion calls `/api/v1/tutor`, `/api/v1/voice` and `/api/v1/voice-chat`. Unversioned routes remain as compatibility aliases. |
| Semantic Versioning | The coordinated reference redesign is versioned as `2.1.0` in `package.json` and `package-lock.json`. |
| Infrastructure as Code | `wrangler.jsonc` tracks Worker, AI, Assets and rate-limit bindings. |
| Cost Optimization / Serverless Limits | Voice payloads and text bodies are bounded; AI requests are rate-limited; the 3D scene remains lazy-loaded. Cloudflare's serverless limits and cold-start characteristics are platform constraints to monitor. |
| Load Balancing / Service Discovery | Cloudflare's edge network routes Worker requests; service bindings are statically declared. No self-managed load balancer or service registry is required for this single Worker. |
| Blue-Green Deployment / Canary Releases / Rolling Deployments / Rollbacks | Cloudflare Worker versions provide deployment history and rollback capability. Traffic-splitting canaries are not configured in this project yet. |

### Deliberately deferred until the product needs them

- **Idempotency and Feature Flags** — important before adding billable writes, enrolments, server-side progress mutations or controlled experiments; neither is configured as a server-side capability yet. Current child progress is local to the device; AI requests are read/response operations and are not persisted as transactions.
- **Message Queues, Pub/Sub, Event-Driven Architecture, Distributed Transactions, Saga Pattern, Dead Letter Queues and Cron Jobs** — no durable asynchronous jobs or server-side content publishing pipeline exists yet. Add Cloudflare Queues and a DLQ when such jobs are introduced; do not add queues merely to imitate a checklist.
- **WebSockets, Long Polling and Server-Sent Events** — current voice is a turn-based request/response exchange (speech-to-text → tutor → text-to-speech). Continuous duplex audio or coordinated multiplayer requires a Durable Object/WebSocket design and a separate latency/cost test.
- **Database Indexing, Query Optimization, N+1 Queries, Connection Pooling, Read Replicas, Sharding, Partitioning, Replication, Leader Election, CAP Theorem, Eventual Consistency, Optimistic/Pessimistic Locking, Distributed Locks, Race Conditions, Deadlocks, Memory Leaks and Garbage Collection** — there is no server database in the current product; progress is localStorage and lesson content is static. These become relevant when parent accounts and cross-device progress are introduced.
- **Docker, Kubernetes and Helm Charts** — the production runtime is Cloudflare Workers, not a container cluster. Adding Kubernetes would increase operational complexity without solving a current requirement.
- **Terraform** — `wrangler.jsonc` is the current deployment configuration. Terraform can be added if the Cloudflare account infrastructure grows beyond this Worker.
- **OAuth and IAM** — there are no child accounts or login flow by design. Do not collect child identities. If parent accounts are added later, authentication and parental consent must be designed first.
- **Webhooks, gRPC, TCP vs UDP, DNS, HTTP/2 & HTTP/3, Network Partitions and Clock Skew** — mostly platform/protocol concerns at this stage; there is no app-owned distributed service mesh.
- **Distributed Tracing, Alerts, Chaos Engineering, P99/Tail Latency dashboards, formal SLOs/SLIs and Error Budgets** — not yet instrumented as formal operational targets. The new request logs provide a foundation, but no SLO attainment is claimed.

## Reference C — reusable visual-effects workflow

The third supplied recording demonstrates an asset-first workflow that combines an AI-assisted coding workflow (Claude with GitHub), reusable visual assets, asset libraries, game prototypes, basic examples and reusable visual effects. A blooming/bloom-style effect is shown as an example.

### How this applies to this product and future projects

- Keep visual effects, motion primitives, icons, illustrations and sound cues in reusable, clearly named asset/component libraries.
- Prototype an interaction or visual effect in isolation before integrating it into a production screen.
- Prefer adapting a tested component or effect over repeatedly rebuilding the same effect.
- Keep effects consistent with the product's visual language, responsive layout and performance budget.
- Treat Claude/GitHub as one demonstrated workflow, not a mandatory vendor dependency; preserve version control, reviewable changes and reproducible builds regardless of tools.
- Use bloom/glow sparingly. It must not reduce text contrast, obscure controls, distract children, or cause unnecessary GPU work.
- Record asset provenance and licensing where third-party assets are used.

This workflow is a design-system and implementation practice. It does not mean every screen should contain a bloom effect or that every project needs a game prototype.

## Reference B — motion and interaction vocabulary

The supplied Instagram Reel describes these ten transitions. They are applied only where they improve comprehension or feedback:

1. **Dark-mode wipe** — a circular ink reveal originates at the appearance control.
2. **Number odometer** — parent metrics and learning progress roll into their new values.
3. **Text decode** — hero headings resolve from scrambled glyphs into readable text; the accessible label remains the final phrase.
4. **Drag lift** — discovery cards lift with depth and a restrained shadow.
5. **Avatar fan-out** — the illustrated guide faces spread on hover over the age cards.
6. **Toast stack** — completion, activity and save feedback appears as a short stacked notification.
7. **Swipe actions** — a discovery card can be swiped to save it; a visible save control remains available for accessibility.
8. **Checkmark draw** — progress and completion marks animate as a drawn stroke.
9. **Carousel depth** — selected subject filters come forward while inactive filters recede slightly.
10. **Delete collapse** — removing a saved discovery from the Saved view uses a layout-aware collapse instead of an abrupt disappearance.

All motion must respect `prefers-reduced-motion`, keep touch targets usable, and never obscure lesson text or controls.

## Curriculum audit

The Nigerian subject labels use NERDC's revised approved subject offerings dated 8 September 2025, not older unofficial subject lists. Primary 1–3 and Primary 4–6 have different approved offerings; optional Arabic/French and faith-specific CRS/Islamic Studies are labelled as optional/choice rather than universal requirements. England coverage uses the official primary curriculum programmes for Key Stages 1 and 2. Ages 9–12 are described as Primary 4–6 / KS2 with a transition bridge for 12-year-olds, because England KS2 itself is ages 7–11.

Primary references:
- NERDC revised approved subjects: https://nerdc.org.ng/ecurriculum/Doc/NERDC-approved-subjects-notice.pdf
- England primary curriculum: https://www.gov.uk/government/publications/national-curriculum-in-england-primary-curriculum
- England KS1/KS2 overview: https://www.gov.uk/national-curriculum/key-stage-1-and-2

The learning library currently contains 26 discovery cards with a one-to-one curriculum lesson module, practical activity, knowledge check and source field. Curriculum completeness still requires teacher review and continued additions; the count is not a claim that every syllabus objective is covered.
