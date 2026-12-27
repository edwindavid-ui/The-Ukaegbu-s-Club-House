# Parent account authentication

The Club House uses a Cloudflare Worker edge auth service backed by Neon PostgreSQL. The FastAPI/Gemini service remains separate; auth credentials are never forwarded to it.

## Account model

- Accounts are for a parent or guardian. The app does not ask children in either learning age band to enter names, email addresses or other personal details.
- Email is the login identifier; it is normalized to lowercase and stored with a unique constraint.
- Passwords are stored as PBKDF2-HMAC-SHA512 hashes with a per-account random 16-byte salt and 100,000 iterations; the password is HMAC-SHA512 peppered before PBKDF2. Plaintext passwords are never persisted.
- Email ownership verification and password reset email delivery are not implemented yet. Do not describe an email as verified, and do not use this account as proof of identity or age.
- Learning lessons, games and the Guide remain usable without signing in. Authentication is optional until a feature genuinely needs a parent-owned account.

## Session design

- Access JWT: HS256, 15-minute expiry, fixed issuer and audience, unique token ID, subject, session ID and parent role.
- Refresh token: 256-bit random secret, 30-day absolute session expiry, stored only as a SHA-256 hash in Neon PostgreSQL, rotated on every refresh.
- Both tokens are sent only in `Secure`, `HttpOnly`, `SameSite=Strict` cookies. Access cookie scope is `/api`; refresh cookie scope is `/api/auth`.
- `/api/auth/me` verifies the JWT and checks the active PostgreSQL session, so logout and refresh-token replay can revoke an access token immediately.
- Refresh-token reuse revokes the session family. Logout revokes the PostgreSQL session and clears both cookies.
- Mutating routes require an exact same-origin `Origin` header. JSON bodies are streamed and capped at 8 KB.
- Auth attempts are rate-limited by source IP and a one-way hash of the normalized email. If the rate limiter is unavailable, auth fails closed.
- PostgreSQL statements are parameterized. Account responses are private/no-store. No credentials or tokens are logged.

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a parent/guardian account |
| POST | `/api/auth/login` | Sign in and issue cookies |
| POST | `/api/auth/refresh` | Rotate the refresh token and issue a new access JWT |
| POST | `/api/auth/logout` | Revoke the active session |
| GET | `/api/auth/me` | Return the current parent account, if signed in |

## Deployment

The deployment workflow applies `migrations/0001_auth.sql` to the Neon PostgreSQL database supplied through the `NEON_DATABASE_URL` GitHub Actions secret. It provisions random 256-bit `AUTH_JWT_SECRET` and `AUTH_PASSWORD_PEPPER` values only when those Worker secrets are absent, then configures `DATABASE_URL` on the public Worker. Existing secrets are retained between deploys; secret values are never committed or printed. The Cloudflare API token used by GitHub Actions must have permission to deploy Workers and manage Worker secrets.

A production smoke test registers a disposable test account, checks `/me`, rotates the refresh token, logs out, and confirms the session is no longer authenticated. The smoke test uses a unique `example.invalid` address and removes its temporary local files.

## Performance notes

- Neon PostgreSQL is queried only when the account panel is opened or an auth/progress route is called; static asset and lesson navigation do not query the database.
- The account panel is a separate lazy-loaded chunk (about 2 KB gzip in the current local build).
- The Worker performs JWT verification with WebCrypto and checks session state in Neon PostgreSQL for `/me`. Public lesson/game/Guide requests do not perform auth database lookups.
