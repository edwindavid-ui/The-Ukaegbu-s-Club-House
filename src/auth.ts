import { neon } from "@neondatabase/serverless";

interface D1Result<T = unknown> { results?: T[]; success?: boolean; meta?: { changes?: number } }
interface D1Statement { bind(...values: unknown[]): D1Statement; first<T = unknown>(): Promise<T | null>; all<T = unknown>(): Promise<{ results: T[] }>; run<T = unknown>(): Promise<D1Result<T>> }
export interface AuthDatabase { prepare(query: string): D1Statement }
export interface AuthEnv { DATABASE_URL?: string; AUTH_JWT_SECRET?: string; AUTH_PASSWORD_PEPPER?: string; API_RATE_LIMITER?: { limit(input: { key: string; delta?: number }): Promise<{ success: boolean }> } }

export async function checkAuthDatabase(connectionString?: string): Promise<boolean> {
  if (!connectionString) return false;
  try {
    const sql = neon(connectionString);
    await sql.query("SELECT 1");
    return true;
  } catch (error) {
    console.error(JSON.stringify({
      event: "auth_database_probe_failed",
      errorType: error instanceof Error ? error.name : "unknown"
    }));
    return false;
  }
}

function createAuthDatabase(connectionString: string): AuthDatabase {
  const sql = neon(connectionString, { fullResults: true });
  return {
    prepare(query: string): D1Statement {
      let values: unknown[] = [];
      const toPostgres = () => {
        let valuesIndex = 0;
        return query.replace(/\?/g, () => "$" + (++valuesIndex));
      };
      const statement: D1Statement = {
        bind(...bound: unknown[]) { values = bound; return statement; },
        async first<T>() {
          const result = await sql.query(toPostgres(), values);
          return (result.rows[0] as T | undefined) ?? null;
        },
        async all<T>() {
          const result = await sql.query(toPostgres(), values);
          return { results: result.rows as T[] };
        },
        async run<T>() {
          const result = await sql.query(toPostgres(), values);
          return { meta: { changes: result.rowCount ?? result.rows.length } } as D1Result<T>;
        }
      };
      return statement;
    }
  };
}

const ISSUER = "https://the-ukaegbu-s-club-house.princendukaihe799.workers.dev";
const AUDIENCE = "ukaegbu-club-house-web";
const ACCESS_SECONDS = 15 * 60;
const SESSION_SECONDS = 30 * 24 * 60 * 60;
// Cloudflare production WebCrypto currently caps PBKDF2 at 100,000 iterations.
// A separately stored HMAC pepper adds defence if the D1 password table is exposed.
const ITERATIONS = 100_000;
const encoder = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}
function asArrayBuffer(value: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(value.byteLength);
  new Uint8Array(copy).set(value);
  return copy;
}
async function sha256(value: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}
async function derivePassword(password: string, salt: Uint8Array, iterations: number, hash: "SHA-256" | "SHA-512"): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const length = hash === "SHA-512" ? 512 : 256;
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash, salt: asArrayBuffer(salt), iterations }, key, length));
}
async function pepperPassword(password: string, pepper: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(pepper), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(password))));
}
async function hashPassword(password: string, pepper: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const peppered = await pepperPassword(password, pepper);
  const hash = await derivePassword(peppered, salt, ITERATIONS, "SHA-512");
  return `pbkdf2-sha512-peppered$${ITERATIONS}$${b64url(salt)}$${b64url(hash)}`;
}
async function verifyPassword(password: string, encoded: string, pepper: string): Promise<boolean> {
  const [algorithm, iterationText, saltText, hashText] = encoded.split("$");
  const iterations = Number(iterationText);
  if (!Number.isInteger(iterations) || iterations < 100_000 || iterations > ITERATIONS || !saltText || !hashText) return false;
  try {
    const salt = unb64url(saltText);
    const expected = unb64url(hashText);
    if (algorithm === "pbkdf2-sha512-peppered") {
      const peppered = await pepperPassword(password, pepper);
      return constantTimeEqual(await derivePassword(peppered, salt, iterations, "SHA-512"), expected);
    }
    // Backward compatibility for any earlier low-cost SHA-256 records.
    if (algorithm === "pbkdf2-sha256") return constantTimeEqual(await derivePassword(password, salt, iterations, "SHA-256"), expected);
    return false;
  } catch { return false; }
}
async function jwtKey(secret: string, usage: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, usage);
}
interface JwtClaims { sub: string; sid: string; email: string; role: "parent"; iss: string; aud: string; iat: number; exp: number; jti: string }
async function signAccessToken(claims: JwtClaims, secret: string): Promise<string> {
  const header = b64url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = b64url(encoder.encode(JSON.stringify(claims)));
  const signingInput = `${header}.${payload}`;
  const signature = await crypto.subtle.sign("HMAC", await jwtKey(secret, ["sign"]), encoder.encode(signingInput));
  return `${signingInput}.${b64url(new Uint8Array(signature))}`;
}
async function verifyAccessToken(token: string, secret: string): Promise<JwtClaims | null> {
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some(part => part.length > 4096)) return null;
  try {
    const header = JSON.parse(new TextDecoder().decode(unb64url(parts[0])));
    if (header.alg !== "HS256" || header.typ !== "JWT") return null;
    const valid = await crypto.subtle.verify("HMAC", await jwtKey(secret, ["verify"]), asArrayBuffer(unb64url(parts[2])), encoder.encode(`${parts[0]}.${parts[1]}`));
    if (!valid) return null;
    const claims = JSON.parse(new TextDecoder().decode(unb64url(parts[1]))) as JwtClaims;
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== ISSUER || claims.aud !== AUDIENCE || !claims.sub || !claims.sid || !claims.email || !claims.jti || claims.role !== "parent" || !Number.isFinite(claims.iat) || !Number.isFinite(claims.exp) || claims.exp <= now || claims.iat > now + 60) return null;
    return claims;
  } catch { return null; }
}
function cookieValue(request: Request, name: string): string | null {
  const raw = request.headers.get("Cookie") || "";
  for (const item of raw.split(";")) {
    const separator = item.indexOf("=");
    if (separator > 0 && item.slice(0, separator).trim() === name) return item.slice(separator + 1).trim();
  }
  return null;
}
function authCookies(access: string, refresh: string): string[] {
  return [
    `clubhouse_access=${access}; Path=/api; Max-Age=${ACCESS_SECONDS}; Secure; HttpOnly; SameSite=Strict`,
    `clubhouse_refresh=${refresh}; Path=/api/auth; Max-Age=${SESSION_SECONDS}; Secure; HttpOnly; SameSite=Strict`
  ];
}
function clearCookies(): string[] {
  return [
    "clubhouse_access=; Path=/api; Max-Age=0; Secure; HttpOnly; SameSite=Strict",
    "clubhouse_refresh=; Path=/api/auth; Max-Age=0; Secure; HttpOnly; SameSite=Strict"
  ];
}
function response(body: unknown, status = 200, cookies: string[] = []): Response {
  const headers = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, private", Pragma: "no-cache", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Strict-Transport-Security": "max-age=31536000; includeSubDomains", "Permissions-Policy": "camera=(), geolocation=(), payment=(), microphone=(self)", "Cross-Origin-Resource-Policy": "same-origin" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}
async function parseBody(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("Content-Type") || "";
  const length = Number(request.headers.get("Content-Length") || 0);
  if (!contentType.toLowerCase().includes("application/json") || (Number.isFinite(length) && length > 8192)) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 8192) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } catch { return null; }
  finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
  } catch { return null; }
}
function emailFrom(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}
function sessionCookie(sessionId: string, secret: string): string { return `${sessionId}.${secret}`; }
function parseRefresh(value: string | null): { sessionId: string; secret: string } | null {
  if (!value || value.length > 180) return null;
  const [sessionId, secret, extra] = value.split(".");
  return !extra && /^[0-9a-f-]{36}$/i.test(sessionId || "") && /^[A-Za-z0-9_-]{40,60}$/.test(secret || "") ? { sessionId, secret } : null;
}
async function createSession(db: AuthDatabase, user: { id: string; email: string }): Promise<{ sid: string; refresh: string; expiresAt: number }> {
  const sid = crypto.randomUUID();
  const refreshSecret = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const refresh = sessionCookie(sid, refreshSecret);
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  await db.prepare("INSERT INTO auth_sessions (id, user_id, refresh_hash, created_at, expires_at, revoked_at) VALUES (?, ?, ?, ?, ?, NULL)")
    .bind(sid, user.id, await sha256(refreshSecret), Math.floor(Date.now() / 1000), expiresAt).run();
  return { sid, refresh, expiresAt };
}
async function enforceRateLimit(env: AuthEnv, request: Request, keySuffix: string): Promise<boolean | null> {
  if (!env.API_RATE_LIMITER) return null;
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  try {
    const result = await env.API_RATE_LIMITER.limit({ key: `auth:${ip}:${keySuffix}`, delta: 15 });
    return result.success;
  } catch (error) {
    console.error(JSON.stringify({ event: "auth_rate_limit_failed", keySuffix, reason: error instanceof Error ? error.message.slice(0, 240) : "unknown" }));
    return null;
  }
}
async function getAuthenticatedUser(request: Request, env: AuthEnv): Promise<{ id: string; email: string; role: "parent" } | null> {
  const token = cookieValue(request, "clubhouse_access");
  if (!token || !env.AUTH_JWT_SECRET || !env.DATABASE_URL) return null;
  const db = createAuthDatabase(env.DATABASE_URL);
  const claims = await verifyAccessToken(token, env.AUTH_JWT_SECRET);
  if (!claims) return null;
  const session = await db.prepare("SELECT s.id, s.user_id, s.expires_at, s.revoked_at, u.email, u.role FROM auth_sessions s JOIN auth_users u ON u.id = s.user_id WHERE s.id = ? LIMIT 1").bind(claims.sid).first<{ id: string; user_id: string; expires_at: number; revoked_at: number | null; email: string; role: string }>();
  if (!session || session.user_id !== claims.sub || session.revoked_at !== null || session.expires_at <= Math.floor(Date.now() / 1000) || session.role !== "parent") return null;
  return { id: session.user_id, email: session.email, role: "parent" };
}

export async function handleAuthRequest(request: Request, env: AuthEnv, path: string): Promise<Response | null> {
  let stage = "configuration";
  try {
  if (!path.startsWith("/api/auth/")) return null;
  const db = env.DATABASE_URL ? createAuthDatabase(env.DATABASE_URL) : null;
  if (!db || !env.AUTH_JWT_SECRET || env.AUTH_JWT_SECRET.length < 32 || !env.AUTH_PASSWORD_PEPPER || env.AUTH_PASSWORD_PEPPER.length < 32) {
    console.error(JSON.stringify({ event: "auth_configuration_missing", databaseBound: Boolean(env.DATABASE_URL), jwtSecretPresent: Boolean(env.AUTH_JWT_SECRET), jwtSecretLengthValid: Boolean(env.AUTH_JWT_SECRET && env.AUTH_JWT_SECRET.length >= 32), passwordPepperPresent: Boolean(env.AUTH_PASSWORD_PEPPER), passwordPepperLengthValid: Boolean(env.AUTH_PASSWORD_PEPPER && env.AUTH_PASSWORD_PEPPER.length >= 32) }));
    return response({ error: "Account services are temporarily unavailable. Please try again later.", code: "AUTH_CONFIGURATION_MISSING" }, 503);
  }
  stage = "request_validation";
  const url = new URL(request.url);
  const route = path.slice("/api/auth".length);
  if (!["/me"].includes(route)) {
    if (request.headers.get("Origin") !== url.origin) return response({ error: "Request origin not allowed." }, 403);
  }
  if (route === "/me" && request.method === "GET") {
    const user = await getAuthenticatedUser(request, env);
    return user ? response({ authenticated: true, user }) : response({ authenticated: false, canRefresh: Boolean(cookieValue(request, "clubhouse_refresh")) }, 200);
  }
  if (request.method !== "POST") return response({ error: "Method not allowed." }, 405);
  if (!["/register", "/login", "/refresh", "/logout"].includes(route)) return response({ error: "Account route not found." }, 404);
  stage = "ip_rate_limit";
  const ipAllowed = await enforceRateLimit(env, request, "ip:" + route);
  if (ipAllowed === null) return response({ error: "Account protection is temporarily unavailable. Please try again shortly." }, 503);
  if (!ipAllowed) return response({ error: "Too many account requests. Pause for a minute and try again." }, 429);

  if (route === "/logout") {
    stage = "logout";
    const refresh = parseRefresh(cookieValue(request, "clubhouse_refresh"));
    if (refresh) await db.prepare("UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL").bind(Math.floor(Date.now() / 1000), refresh.sessionId).run();
    const token = cookieValue(request, "clubhouse_access");
    if (token) {
      const claims = await verifyAccessToken(token, env.AUTH_JWT_SECRET);
      if (claims) await db.prepare("UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL").bind(Math.floor(Date.now() / 1000), claims.sid).run();
    }
    return response({ ok: true }, 200, clearCookies());
  }

  if (route === "/refresh") {
    stage = "refresh";
    const refresh = parseRefresh(cookieValue(request, "clubhouse_refresh"));
    if (!refresh) return response({ error: "Your session has expired. Please sign in again." }, 401, clearCookies());
    const session = await db.prepare("SELECT s.id, s.user_id, s.refresh_hash, s.expires_at, s.revoked_at, u.email, u.role FROM auth_sessions s JOIN auth_users u ON u.id = s.user_id WHERE s.id = ? LIMIT 1").bind(refresh.sessionId).first<{ id: string; user_id: string; refresh_hash: string; expires_at: number; revoked_at: number | null; email: string; role: string }>();
    const now = Math.floor(Date.now() / 1000);
    if (!session || session.revoked_at !== null || session.expires_at <= now || session.role !== "parent") return response({ error: "Your session has expired. Please sign in again." }, 401, clearCookies());
    const suppliedHash = await sha256(refresh.secret);
    if (!constantTimeEqual(encoder.encode(suppliedHash), encoder.encode(session.refresh_hash))) {
      await db.prepare("UPDATE auth_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL").bind(now, refresh.sessionId).run();
      return response({ error: "This session could not be renewed. Please sign in again." }, 401, clearCookies());
    }
    const nextSecret = b64url(crypto.getRandomValues(new Uint8Array(32)));
    const nextRefresh = sessionCookie(refresh.sessionId, nextSecret);
    const update = await db.prepare("UPDATE auth_sessions SET refresh_hash = ?, rotated_at = ? WHERE id = ? AND refresh_hash = ? AND revoked_at IS NULL AND expires_at > ?")
      .bind(await sha256(nextSecret), now, refresh.sessionId, session.refresh_hash, now).run();
    if ((update.meta?.changes || 0) !== 1) return response({ error: "Your session changed. Please sign in again." }, 401, clearCookies());
    const access = await signAccessToken({ sub: session.user_id, sid: session.id, email: session.email, role: "parent", iss: ISSUER, aud: AUDIENCE, iat: now, exp: now + ACCESS_SECONDS, jti: crypto.randomUUID() }, env.AUTH_JWT_SECRET);
    return response({ ok: true }, 200, authCookies(access, nextRefresh));
  }

  stage = "body_validation";
  const body = await parseBody(request);
  if (!body) return response({ error: "Send a valid JSON request no larger than 8 KB." }, 400);
  const email = emailFrom(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || password.length < 12 || password.length > 128) return response({ error: "Enter a valid email and a password between 12 and 128 characters." }, 400);
  stage = "email_rate_limit";
  const emailAllowed = await enforceRateLimit(env, request, "email:" + await sha256(email));
  if (emailAllowed === null) return response({ error: "Account protection is temporarily unavailable. Please try again shortly." }, 503);
  if (!emailAllowed) return response({ error: "Too many account attempts for this address. Pause and try again." }, 429);

  if (route === "/register") {
    stage = "password_hash";
    const passwordHash = await hashPassword(password, env.AUTH_PASSWORD_PEPPER);
    const userId = crypto.randomUUID();
    const now = Math.floor(Date.now() / 1000);
    try {
      stage = "user_insert";
      await db.prepare("INSERT INTO auth_users (id, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, 'parent', ?, ?)")
        .bind(userId, email, passwordHash, now, now).run();
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      console.error(JSON.stringify({ event: "auth_register_insert_failed", errorType: error instanceof Error ? error.name : "unknown", reason: error instanceof Error ? error.message.slice(0, 240) : "unknown" }));
      if (/unique|constraint/i.test(message)) return response({ ok: true, message: "If this email can be registered, the account is ready. Try signing in." }, 201);
      return response({ error: "We could not create the account right now. Please try again.", code: "ACCOUNT_CREATE_FAILED" }, 503);
    }
    let session: { sid: string; refresh: string; expiresAt: number };
    try {
      stage = "registration_session_create";
      session = await createSession(db, { id: userId, email });
    } catch (error) {
      console.error(JSON.stringify({
        event: "auth_register_session_failed",
        errorType: error instanceof Error ? error.name : "unknown",
        reason: error instanceof Error ? error.message.slice(0, 240) : "unknown"
      }));
      return response({ error: "The account was created, but its secure session could not be started. Please try signing in.", code: "SESSION_CREATE_FAILED" }, 503);
    }
    const nowSeconds = Math.floor(Date.now() / 1000);
    stage = "registration_token_sign";
    const access = await signAccessToken({ sub: userId, sid: session.sid, email, role: "parent", iss: ISSUER, aud: AUDIENCE, iat: nowSeconds, exp: nowSeconds + ACCESS_SECONDS, jti: crypto.randomUUID() }, env.AUTH_JWT_SECRET);
    return response({ ok: true, user: { id: userId, email, role: "parent" } }, 201, authCookies(access, session.refresh));
  }

  stage = "user_lookup";
  const user = await db.prepare("SELECT id, email, password_hash, role FROM auth_users WHERE email = ? LIMIT 1").bind(email).first<{ id: string; email: string; password_hash: string; role: string }>();
  if (!user || user.role !== "parent") {
    await derivePassword(await pepperPassword(password, env.AUTH_PASSWORD_PEPPER), new Uint8Array(16), ITERATIONS, "SHA-512"); // Keep unknown-account login timing close to a real password check.
    return response({ error: "Email or password is incorrect." }, 401);
  }
  stage = "password_verify";
  const valid = await verifyPassword(password, user.password_hash, env.AUTH_PASSWORD_PEPPER);
  if (!valid) return response({ error: "Email or password is incorrect." }, 401);
  stage = "login_session_create";
  const session = await createSession(db, user);
  const now = Math.floor(Date.now() / 1000);
  stage = "login_token_sign";
  const access = await signAccessToken({ sub: user.id, sid: session.sid, email: user.email, role: "parent", iss: ISSUER, aud: AUDIENCE, iat: now, exp: now + ACCESS_SECONDS, jti: crypto.randomUUID() }, env.AUTH_JWT_SECRET);
  return response({ ok: true, user: { id: user.id, email: user.email, role: "parent" } }, 200, authCookies(access, session.refresh));
  } catch (error) {
    console.error(JSON.stringify({
      event: "auth_handler_stage_failed",
      stage,
      errorType: error instanceof Error ? error.name : "unknown",
      reason: error instanceof Error ? error.message.slice(0, 240) : "unknown"
    }));
    return response({ error: "Account services are temporarily unavailable. Please try again.", code: "AUTH_HANDLER_STAGE_FAILED", stage }, 503);
  }
}


type ProgressBand = "explorers" | "innovators";
type ProgressRecord = { ageBand: ProgressBand; completedLessons: string[]; savedLessons: string[]; completedProjects: string[]; updatedAt: number };
function progressIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > 80) return null;
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length < 1 || item.length > 100 || !/^[a-z0-9][a-z0-9_-]*$/i.test(item)) return null;
    if (!result.includes(item)) result.push(item);
  }
  return result;
}
function progressRecord(row: Record<string, unknown>): ProgressRecord | null {
  const ageBand = row.age_band;
  if (ageBand !== "explorers" && ageBand !== "innovators") return null;
  const list = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string").slice(0, 80);
    if (typeof value === "string") { try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 80) : []; } catch { return []; } }
    return [];
  };
  return { ageBand, completedLessons: list(row.completed_lessons), savedLessons: list(row.saved_lessons), completedProjects: list(row.completed_projects), updatedAt: Number(row.updated_at) || 0 };
}
export async function handleProgressRequest(request: Request, env: AuthEnv): Promise<Response | null> {
  if (new URL(request.url).pathname !== "/api/progress") return null;
  try {
    if (request.method !== "GET" && request.method !== "PUT") return response({ error: "Method not allowed." }, 405);
    if (!env.DATABASE_URL || !env.AUTH_JWT_SECRET || env.AUTH_JWT_SECRET.length < 32) return response({ error: "Parent progress is temporarily unavailable." }, 503);
    const url = new URL(request.url);
    if (request.method === "PUT" && request.headers.get("Origin") !== url.origin) return response({ error: "Request origin not allowed." }, 403);
    const user = await getAuthenticatedUser(request, env);
    if (!user) return response({ error: "Sign in to access parent progress.", code: "AUTH_REQUIRED" }, 401);
    if (env.API_RATE_LIMITER) { const limit = await env.API_RATE_LIMITER.limit({ key: "parent-progress:" + user.id, delta: 1 }); if (!limit.success) return response({ error: "Progress is being saved too frequently. Please wait a moment." }, 429); }
    const db = createAuthDatabase(env.DATABASE_URL);
    if (request.method === "GET") {
      const rows = await db.prepare("SELECT age_band, completed_lessons, saved_lessons, completed_projects, updated_at FROM child_progress WHERE user_id = ? ORDER BY age_band").bind(user.id).all<Record<string, unknown>>();
      return response({ progress: rows.results.map(progressRecord).filter((item): item is ProgressRecord => item !== null) });
    }
    const body = await parseBody(request);
    if (!body) return response({ error: "Send a valid progress update as JSON." }, 400);
    const ageBand = body.ageBand;
    const completedLessons = progressIds(body.completedLessons);
    const savedLessons = progressIds(body.savedLessons);
    const completedProjects = progressIds(body.completedProjects);
    if ((ageBand !== "explorers" && ageBand !== "innovators") || !completedLessons || !savedLessons || !completedProjects) return response({ error: "The progress update contains an invalid age group or learning record." }, 400);
    const updatedAt = Math.floor(Date.now() / 1000);
    await db.prepare("INSERT INTO child_progress (user_id, age_band, completed_lessons, saved_lessons, completed_projects, updated_at) VALUES (?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?) ON CONFLICT (user_id, age_band) DO UPDATE SET completed_lessons = EXCLUDED.completed_lessons, saved_lessons = EXCLUDED.saved_lessons, completed_projects = EXCLUDED.completed_projects, updated_at = EXCLUDED.updated_at").bind(user.id, ageBand, JSON.stringify(completedLessons), JSON.stringify(savedLessons), JSON.stringify(completedProjects), updatedAt).run();
    return response({ ok: true, progress: { ageBand, completedLessons, savedLessons, completedProjects, updatedAt } });
  } catch (error) {
    console.error(JSON.stringify({ event: "parent_progress_failed", errorType: error instanceof Error ? error.name : "unknown", reason: error instanceof Error ? error.message.slice(0, 180) : "unknown" }));
    return response({ error: "We could not load or save progress right now. Your current device copy is still available." }, 503);
  }
}
