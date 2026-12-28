import { checkAuthDatabase, handleAuthRequest, handleProgressRequest, type AuthEnv } from "./auth";

interface AssetBinding { fetch(request: Request): Promise<Response> }
interface RateLimitBinding { limit(input: { key: string; delta?: number }): Promise<{ success: boolean }> }
interface ServiceBinding { fetch(request: Request): Promise<Response> }
interface Env extends AuthEnv {
  ASSETS: AssetBinding;
  FASTAPI?: ServiceBinding;
  GEMINI_API_KEY?: string;
}

const API_ROUTES = new Set(["/api/tutor", "/api/voice", "/api/voice-chat", "/api/chess-opponent"]);
const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), geolocation=(), payment=(), microphone=(self)",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Permitted-Cross-Domain-Policies": "none"
};

function json(body: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS, "Cache-Control": "no-store", ...extra }
  });
}

function canonicalPath(path: string): string {
  return path.replace(/^\/api\/v1(?=\/)/, "/api");
}


async function readBoundedBody(request: Request, maxBytes: number): Promise<ArrayBuffer | null> {
  if (!request.body) return new ArrayBuffer(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body.buffer;
}

function internalHeaders(env: Env, requestId: string): Headers {
  const headers = new Headers({
    "X-Request-ID": requestId,
    "Accept": "application/json"
  });
  if (env.GEMINI_API_KEY) headers.set("X-Internal-Gemini-Key", env.GEMINI_API_KEY);
  return headers;
}

async function backendHealth(env: Env, requestId: string, probe = false): Promise<{ response: Response | null; data: any }> {
  if (!env.FASTAPI) return { response: null, data: { ok: false, error: "FastAPI service binding is missing." } };
  try {
    const response = await env.FASTAPI.fetch(new Request(`https://fastapi.internal/health${probe ? "?probe=true" : ""}`, {
      method: "GET",
      headers: internalHeaders(env, requestId)
    }));
    const data = await response.json().catch(() => ({}));
    return { response, data };
  } catch (error) {
    console.error(JSON.stringify({ event: "fastapi_health_failed", requestId, reason: error instanceof Error ? error.message : "unknown" }));
    return { response: null, data: { ok: false, error: "FastAPI could not be reached." } };
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = canonicalPath(url.pathname);
    const requestId = crypto.randomUUID();
    const startedAt = Date.now();
    const log = (status: number) => console.log(JSON.stringify({
      event: "gateway_response",
      requestId,
      path,
      status,
      durationMs: Date.now() - startedAt
    }));

    if (path === "/api/health" && request.method === "GET") {
      // Public health checks must remain cheap and side-effect-free. Never let an unauthenticated
      // query parameter trigger live Gemini model probes (which consume provider quota).
      const { response, data } = await backendHealth(env, requestId);
      const configured = Boolean(data?.configured);
      const connected = Boolean(response?.ok);
      log(connected ? 200 : 503);
      return json({
        ok: connected,
        apiVersion: "v1",
        gateway: "Cloudflare Worker",
        backend: "FastAPI Python Worker",
        fastApiConnected: connected,
        geminiConfigured: configured,
        provider: "Google Gemini",
        textModel: data?.textModel || null,
        availableTextModel: data?.availableTextModel || null,
        ttsModel: data?.ttsModel || null,
        modelProbeStatus: data?.modelProbeStatus ?? null,
        modelProbeAttempts: data?.modelProbeAttempts ?? [],
        generateContentAvailableTextModel: data?.generateContentAvailableTextModel || null,
        generateContentModelProbeAttempts: data?.generateContentModelProbeAttempts ?? [],
        modelAvailable: data?.modelAvailable ?? null,
        interactionApiAvailable: data?.interactionApiAvailable ?? null,
        modelProbeError: data?.modelProbeError ?? null,
        liveVoiceConfigured: false,
        routes: ["/api/v1/tutor", "/api/v1/voice", "/api/v1/voice-chat", "/api/v1/chess-opponent", "/api/health", "/api/ready"],
        requestId
      }, connected ? 200 : 503, { "X-Request-ID": requestId });
    }

    if (path === "/api/ready" && request.method === "GET") {
      const { response, data } = await backendHealth(env, requestId);
      const postgresConnected = await checkAuthDatabase(env.DATABASE_URL);
      let rateLimitOperational = false;
      if (env.API_RATE_LIMITER) {
        try {
          const result = await env.API_RATE_LIMITER.limit({ key: "readiness:" + requestId, delta: 1 });
          rateLimitOperational = Boolean(result.success);
        } catch (error) {
          console.error(JSON.stringify({ event: "auth_rate_limit_readiness_failed", requestId, reason: error instanceof Error ? error.message.slice(0, 180) : "unknown" }));
        }
      }
      const ready = Boolean(response?.ok && data?.configured && env.GEMINI_API_KEY && env.API_RATE_LIMITER && rateLimitOperational && postgresConnected && env.AUTH_JWT_SECRET && env.AUTH_PASSWORD_PEPPER);
      log(ready ? 200 : 503);
      return json({
        ok: ready,
        fastApiConnected: Boolean(response?.ok),
        geminiConfigured: Boolean(data?.configured && env.GEMINI_API_KEY),
        rateLimitConfigured: Boolean(env.API_RATE_LIMITER),
        rateLimitOperational,
        authConfigured: Boolean(postgresConnected && env.AUTH_JWT_SECRET && env.AUTH_JWT_SECRET.length >= 32 && env.AUTH_PASSWORD_PEPPER && env.AUTH_PASSWORD_PEPPER.length >= 32),
        passwordPepperConfigured: Boolean(env.AUTH_PASSWORD_PEPPER && env.AUTH_PASSWORD_PEPPER.length >= 32),
        postgresDatabaseConfigured: Boolean(env.DATABASE_URL),
        postgresDatabaseConnected: postgresConnected,
        jwtSecretLengthValid: Boolean(env.AUTH_JWT_SECRET && env.AUTH_JWT_SECRET.length >= 32),
        liveVoiceConfigured: false,
        requestId
      }, ready ? 200 : 503, { "X-Request-ID": requestId });
    }

    if (path === "/api/progress") {
      const progressResponse = await handleProgressRequest(request, env);
      if (progressResponse) {
        log(progressResponse.status);
        return progressResponse;
      }
    }

    if (path.startsWith("/api/auth/")) {
      try {
        const authResponse = await handleAuthRequest(request, env, path);
        if (authResponse) {
          log(authResponse.status);
          return authResponse;
        }
      } catch (error) {
        console.error(JSON.stringify({ event: "auth_request_failed", requestId, reason: error instanceof Error ? error.message : "unknown" }));
        log(503);
        return json({ error: "Account services are temporarily unavailable. Please try again.", code: "AUTH_HANDLER_FAILED", requestId }, 503, { "X-Request-ID": requestId });
      }
    }

    if (path === "/api/live") {
      log(501);
      return json({ error: "Live voice is not enabled yet. Use the push-to-talk voice conversation instead.", requestId }, 501, { "X-Request-ID": requestId });
    }

    if (!path.startsWith("/api/")) {
      const assetResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(assetResponse.headers);
      for (const [key, value] of Object.entries(SECURITY_HEADERS)) headers.set(key, value);
      const contentType = headers.get("Content-Type") || "";
      const fingerprintedAsset = /-[A-Za-z0-9_-]{8,}\.(?:js|css|mjs|woff2?|png|jpe?g|webp|avif|svg|glb|gltf)$/i.test(path);
      if (assetResponse.ok && fingerprintedAsset) {
        // Vite fingerprints production assets, so these URLs are immutable and safe to cache at the edge.
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
        headers.set("CDN-Cache-Control", "public, max-age=31536000, immutable");
      } else if (path === "/" || contentType.includes("text/html")) {
        // Always revalidate the app shell so a new deployment is picked up immediately.
        headers.set("Cache-Control", "no-cache, max-age=0, must-revalidate");
        headers.set("CDN-Cache-Control", "no-store");
      } else if (assetResponse.ok) {
        headers.set("Cache-Control", "public, max-age=300");
        headers.set("CDN-Cache-Control", "public, max-age=3600");
      } else {
        headers.set("Cache-Control", "no-store");
      }
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Cross-Origin-Resource-Policy", "same-origin");
      headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://images.unsplash.com https://*.unsplash.com https://i.ytimg.com https://*.ytimg.com; media-src 'self' data: blob: https://api.dictionaryapi.dev; connect-src 'self' https://api.dictionaryapi.dev https://api.datamuse.com https://en.wiktionary.org; frame-src https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests");
      return new Response(assetResponse.body, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
    }

    if (request.method !== "POST") {
      log(405);
      return json({ error: "Use POST for this API route.", requestId }, 405, { "X-Request-ID": requestId });
    }
    if (!API_ROUTES.has(path)) {
      log(404);
      return json({ error: "API route not found.", requestId }, 404, { "X-Request-ID": requestId });
    }
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      log(403);
      return json({ error: "Origin not allowed.", requestId }, 403, { "X-Request-ID": requestId });
    }
    const maxBytes = path === "/api/voice-chat" ? 5_500_000 : 64_000;
    const declaredLength = Number(request.headers.get("Content-Length") || 0);
    if (declaredLength > maxBytes) {
      log(413);
      return json({ error: "Request is too large. Please shorten the voice recording or question.", requestId }, 413, { "X-Request-ID": requestId });
    }
    if (!env.FASTAPI) {
      log(503);
      return json({ error: "The private FastAPI service is not connected.", requestId }, 503, { "X-Request-ID": requestId });
    }
    if (!env.GEMINI_API_KEY) {
      log(503);
      return json({ error: "The Gemini API key is not configured on the Cloudflare gateway.", requestId }, 503, { "X-Request-ID": requestId });
    }
    if (!env.API_RATE_LIMITER) {
      log(503);
      return json({ error: "The safety rate limiter is not configured.", requestId }, 503, { "X-Request-ID": requestId });
    }

    const network = request.headers.get("CF-Connecting-IP") || "unknown-network";
    const session = (request.headers.get("X-Clubhouse-Session") || "guest")
      .replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || "guest";
    try {
      const units = path === "/api/voice-chat" ? 3 : 1;
      const ipDecision = await env.API_RATE_LIMITER.limit({ key: `network:${network}`, delta: units });
      if (!ipDecision.success) {
        log(429);
        return json({ error: "This network has reached its short-term learning limit. Please pause, then try again.", requestId }, 429, { "Retry-After": "60", "X-Request-ID": requestId });
      }
      const sessionDecision = await env.API_RATE_LIMITER.limit({ key: `session:${network}:${session}`, delta: units });
      if (!sessionDecision.success) {
        log(429);
        return json({ error: "That is a lot of questions at once. Please pause for a moment, then try again.", requestId }, 429, { "Retry-After": "60", "X-Request-ID": requestId });
      }
    } catch (error) {
      console.error(JSON.stringify({ event: "rate_limit_failed", requestId, reason: error instanceof Error ? error.message : "unknown" }));
      log(503);
      return json({ error: "The safety rate limiter is temporarily unavailable.", requestId }, 503, { "X-Request-ID": requestId });
    }

    let body: ArrayBuffer | null;
    try {
      body = await readBoundedBody(request, maxBytes);
    } catch {
      log(400);
      return json({ error: "The request body could not be read.", requestId }, 400, { "X-Request-ID": requestId });
    }
    if (body === null) {
      log(413);
      return json({ error: "Request is too large. Please shorten the voice recording or question.", requestId }, 413, { "X-Request-ID": requestId });
    }

    const target = new URL(`/api/v1${path.slice(4)}${url.search}`, "https://fastapi.internal");
    // Build a clean internal request rather than forwarding browser hop-by-hop headers.
    const headers = new Headers({
      "Content-Type": request.headers.get("Content-Type") || "application/json",
      "Accept": request.headers.get("Accept") || "application/json",
      "X-Request-ID": requestId,
      "X-Internal-Gemini-Key": env.GEMINI_API_KEY,
      "X-Clubhouse-IP": network
    });
    const sessionHeader = request.headers.get("X-Clubhouse-Session");
    if (sessionHeader) headers.set("X-Clubhouse-Session", sessionHeader.slice(0, 80));
    try {
      const upstream = await env.FASTAPI.fetch(new Request(target.toString(), {
        method: "POST",
        headers,
        body,
        redirect: "manual"
      }));
      const safeHeaders = new Headers(upstream.headers);
      for (const [key, value] of Object.entries(SECURITY_HEADERS)) safeHeaders.set(key, value);
      safeHeaders.set("Cache-Control", "no-store");
      safeHeaders.set("X-Request-ID", upstream.headers.get("X-Request-ID") || requestId);
      log(upstream.status);
      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: safeHeaders
      });
    } catch (error) {
      console.error(JSON.stringify({ event: "fastapi_request_failed", requestId, path, reason: error instanceof Error ? error.message : "unknown" }));
      log(503);
      return json({ error: "The learning service could not be reached. Please try again shortly.", requestId }, 503, { "X-Request-ID": requestId });
    }
  }
};
