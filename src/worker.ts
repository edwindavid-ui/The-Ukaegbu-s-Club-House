interface AssetBinding { fetch(request: Request): Promise<Response> }
interface AIChatBinding { run(model: string, input: unknown, options?: unknown): Promise<any> }
interface RateLimitBinding { limit(input:{key:string;delta?:number}):Promise<{success:boolean}> }
interface ServiceBinding { fetch(request: Request): Promise<Response> }
interface Env { ASSETS: AssetBinding; AI: AIChatBinding; FASTAPI: ServiceBinding; GEMINI_API_KEY?: string; FASTAPI_PROXY_SECRET?: string; API_RATE_LIMITER?: RateLimitBinding }

const FALLBACK_MODEL = "@cf/zai-org/glm-4.7-flash";
const VOICE_MODEL = "@cf/deepgram/aura-2-en";
const TRANSCRIPTION_MODEL = "@cf/openai/whisper-large-v3-turbo";
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const json = (body: unknown, status = 200, extraHeaders: Record<string,string> = {}) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Permissions-Policy": "camera=(), geolocation=(), payment=(), microphone=(self)", "Strict-Transport-Security": "max-age=31536000; includeSubDomains", "X-Permitted-Cross-Domain-Policies": "none", ...extraHeaders } });
function outputText(data: any): string {
  return typeof data === "string" ? data.trim() : String(data?.response ?? data?.choices?.[0]?.message?.content ?? data?.result?.response ?? "").trim();
}
async function runFallback(env: Env, messages: any[], maxTokens = 900): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("The backup learning service took too long. Please try again.")), 18_000); });
    const result = await Promise.race([env.AI.run(FALLBACK_MODEL, { messages, max_tokens: maxTokens, temperature: 0.55, chat_template_kwargs: { enable_thinking: false } }), timeout]);
    const answer = outputText(result);
    if (!answer) throw new Error("The learning guide returned an empty answer.");
    return answer;
  } finally { if (timer) clearTimeout(timer); }
}
function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  return btoa(binary);
}
function extractGeminiText(data: any): string {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  const found: string[] = [];
  const visit = (value: any): void => {
    if (!value) return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (typeof value !== "object") return;
    if (typeof value.text === "string" && value.text.trim()) { found.push(value.text.trim()); return; }
    for (const key of ["content", "output", "steps", "parts", "model_output"]) if (value[key]) visit(value[key]);
  };
  visit(data?.output ?? data?.steps ?? data?.content ?? data);
  return found.join("\n").trim();
}
async function requestGemini(apiKey: string, model: string, input: string, system: string): Promise<{ answer: string; model: string }> {
  let lastError = "Gemini is temporarily unavailable.";
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ model, input, system_instruction: system, store: false, generation_config: { temperature: 0.55, max_output_tokens: 900 } }),
      signal: AbortSignal.timeout(8_000)
    });
    if (response.ok) {
      const data: any = await response.json();
      const answer = extractGeminiText(data);
      if (answer) return { answer, model: data.model || model };
      lastError = "Gemini returned an empty answer.";
      break;
    }
    const detail = await response.text();
    lastError = `Gemini ${response.status}: ${detail.slice(0, 180)}`;
    if (![429, 500, 502, 503, 504].includes(response.status)) break;
    if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 350 * (2 ** attempt) + Math.floor(Math.random() * 120)));
  }
  throw new Error(lastError);
}

let geminiFailureStreak = 0;
let geminiCircuitOpenUntil = 0;
async function runGeminiModels(apiKey: string, input: string, system: string): Promise<{answer:string;model:string}|null> {
  if (Date.now() < geminiCircuitOpenUntil) return null;
  for (const model of GEMINI_MODELS) {
    try {
      const result = await requestGemini(apiKey, model, input, system);
      geminiFailureStreak = 0;
      return result;
    } catch (error) {
      console.warn(JSON.stringify({event:"gemini_model_unavailable",model,reason:error instanceof Error?error.message.slice(0,120):"unknown"}));
    }
  }
  geminiFailureStreak += 1;
  if (geminiFailureStreak >= 2) {
    geminiCircuitOpenUntil = Date.now() + 20_000;
    geminiFailureStreak = 0;
    console.warn(JSON.stringify({event:"gemini_circuit_open",cooldownMs:20_000}));
  }
  return null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/^\/api\/v1(?=\/)/, "/api");
    const requestId = crypto.randomUUID();
    const startedAt = Date.now();
    const respond = (body: any, status = 200, headers: Record<string,string> = {}) => {
      console.log(JSON.stringify({event:"api_response",requestId,path:pathname,status,durationMs:Date.now()-startedAt}));
      return json({...body,requestId},status,{"X-Request-ID":requestId,...headers});
    };
    if (pathname === "/api/live" && request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return respond({error:"Origin not allowed."},403);
      if (!env.FASTAPI || !env.FASTAPI_PROXY_SECRET) return respond({error:"Live voice is not connected yet."},503);
      if (!env.API_RATE_LIMITER) return respond({error:"The safety limiter is not configured. Please try again later."},503);
      {
        const network = request.headers.get("CF-Connecting-IP") || "unknown-network";
        try {
          const decision = await env.API_RATE_LIMITER.limit({key:"live:"+network,delta:10});
          if (!decision.success) return respond({error:"Please wait a minute before starting another live voice session."},429,{"Retry-After":"60"});
        } catch (error) {
          console.error(JSON.stringify({event:"live_rate_limit_error",requestId,reason:error instanceof Error?error.message:"unknown"}));
          return respond({error:"The voice safety limiter is unavailable. Please try again shortly."},503);
        }
      }
      const target = new URL("/api/v1/live" + url.search, "https://fastapi.internal");
      const headers = new Headers(request.headers); headers.set("X-Clubhouse-Proxy-Key", env.FASTAPI_PROXY_SECRET); headers.set("X-Clubhouse-IP", request.headers.get("CF-Connecting-IP") || "unknown"); headers.set("X-Request-ID", requestId);
      return env.FASTAPI.fetch(new Request(target.toString(), { method: request.method, headers, body: request.body }));
    }
    if (pathname === "/api/health" && request.method === "GET") return respond({
      ok: true,
      aiConfigured: Boolean(env.AI),
      ready: Boolean(env.AI && env.ASSETS),
      rateLimitConfigured: Boolean(env.API_RATE_LIMITER),
      rateLimitPolicy: env.API_RATE_LIMITER ? "Approximate per-location 90 units per 60 seconds; voice-chat requests cost 3 units." : "Not configured",
      apiVersion: "v1",
      provider: env.FASTAPI && env.FASTAPI_PROXY_SECRET ? "FastAPI + Google Gemini" : env.GEMINI_API_KEY ? "Google Gemini free-tier integration enabled" : "Cloudflare Workers AI fallback",
      model: env.FASTAPI && env.FASTAPI_PROXY_SECRET ? "FastAPI Gemini service" : env.GEMINI_API_KEY ? GEMINI_MODELS[0] : FALLBACK_MODEL,
      geminiConfigured: Boolean(env.GEMINI_API_KEY),
      fastApiConfigured: Boolean(env.FASTAPI && env.FASTAPI_PROXY_SECRET),
      liveVoiceConfigured: Boolean(env.FASTAPI && env.FASTAPI_PROXY_SECRET),
      geminiTier: "Free tier (subject to Google project eligibility and quotas)",
      geminiModels: GEMINI_MODELS,
      voiceProvider: env.FASTAPI && env.FASTAPI_PROXY_SECRET ? "Google Gemini voice understanding and speech synthesis through FastAPI" : "Cloudflare Whisper speech-to-text + Workers AI tutor + Deepgram Aura-2 text-to-speech",
      contextualConversation: true,
      routes: ["/api/v1/tutor", "/api/v1/voice", "/api/v1/voice-chat", "/api/v1/chess-opponent", "/api/health", "/api/ready"]
    });
    if (pathname === "/api/ready" && request.method === "GET") return respond({ok:Boolean(env.AI && env.ASSETS),aiBindingAvailable:Boolean(env.AI),assetBindingAvailable:Boolean(env.ASSETS),rateLimitBindingAvailable:Boolean(env.API_RATE_LIMITER),geminiConfigured:Boolean(env.GEMINI_API_KEY || (env.FASTAPI && env.FASTAPI_PROXY_SECRET)),fastApiConfigured:Boolean(env.FASTAPI && env.FASTAPI_PROXY_SECRET)});
    if (!pathname.startsWith("/api/")) {
      const assetResponse = await env.ASSETS.fetch(request);
      const headers = new Headers(assetResponse.headers);
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("X-Frame-Options", "DENY");
      headers.set("Referrer-Policy", "no-referrer");
      headers.set("Permissions-Policy", "camera=(), geolocation=(), payment=(), microphone=(self)");
      headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      headers.set("X-Permitted-Cross-Domain-Policies", "none");
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Cross-Origin-Resource-Policy", "same-origin");
      headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://images.unsplash.com https://*.unsplash.com https://i.ytimg.com https://*.ytimg.com; media-src 'self' data: blob:; connect-src 'self' wss:; frame-src https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests");
      return new Response(assetResponse.body, {status:assetResponse.status,statusText:assetResponse.statusText,headers});
    }
    if (request.method !== "POST") return respond({ error: "Use POST." }, 405);
    if (!["/api/tutor", "/api/voice", "/api/voice-chat", "/api/chess-opponent"].includes(pathname)) return respond({ error: "Not found." }, 404);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return respond({ error: "Origin not allowed." }, 403);
    if (!env.API_RATE_LIMITER) return respond({error:"The safety limiter is not configured. Please try again later."},503);
    {
      const network = request.headers.get("CF-Connecting-IP") || "unknown-network";
      const session = (request.headers.get("X-Clubhouse-Session") || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0,64) || "guest";
      try {
        const units = pathname === "/api/voice-chat" ? 3 : 1;
        const ipDecision = await env.API_RATE_LIMITER.limit({key:`network:${network}`,delta:units});
        if (!ipDecision.success) return respond({error:"This network has reached its short-term learning limit. Please pause, then try again."},429,{"Retry-After":"60"});
        const sessionDecision = await env.API_RATE_LIMITER.limit({key:`session:${network}:${session}`,delta:units});
        if (!sessionDecision.success) return respond({error:"That is a lot of questions at once. Please pause for a moment, then try again."},429,{"Retry-After":"60"});
      } catch (error) { console.error(JSON.stringify({event:"rate_limit_binding_error",requestId,reason:error instanceof Error?error.message:"unknown"})); return respond({error:"The safety limiter is temporarily unavailable. Please try again shortly."},503); }
    }
    if (env.FASTAPI && env.FASTAPI_PROXY_SECRET && ["/api/tutor", "/api/voice", "/api/voice-chat"].includes(pathname)) {
      const target = new URL("/api/v1" + pathname.slice(4), "https://fastapi.internal");
      const headers = new Headers(request.headers); headers.set("X-Clubhouse-Proxy-Key", env.FASTAPI_PROXY_SECRET); headers.set("X-Clubhouse-IP", request.headers.get("CF-Connecting-IP") || "unknown"); headers.set("X-Request-ID", requestId);
      const upstream = await env.FASTAPI.fetch(new Request(target.toString(), {method:request.method,headers,body:request.body,redirect:"manual"}));
      const safeHeaders = new Headers(upstream.headers);
      safeHeaders.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      safeHeaders.set("X-Content-Type-Options", "nosniff");
      safeHeaders.set("X-Frame-Options", "DENY");
      safeHeaders.set("Referrer-Policy", "no-referrer");
      safeHeaders.set("Permissions-Policy", "camera=(), geolocation=(), payment=(), microphone=(self)");
      safeHeaders.set("Cache-Control", "no-store");
      return new Response(upstream.body, {status:upstream.status,statusText:upstream.statusText,headers:safeHeaders});
    }
    let raw = "";
    try { raw = await request.text(); } catch { return respond({ error: "Could not read request." }, 400); }
    const requestLimit = pathname === "/api/voice-chat" ? 5_500_000 : 24_000;
    if (new TextEncoder().encode(raw).byteLength > requestLimit) return respond({ error: "Request too large. Keep voice messages under 20 seconds." }, 413);
    let body: any;
    try { body = JSON.parse(raw); } catch { return respond({ error: "Invalid JSON." }, 400); }

    try {
      if (pathname === "/api/voice-chat") {
        const audioBase64 = String(body.audioBase64 || "").replace(/^data:audio\/[^;]+;base64,/i, "");
        const mimeType = String(body.mimeType || "audio/webm").toLowerCase().split(";")[0];
        if (!audioBase64 || audioBase64.length > 4_000_000) return respond({ error: "Record a short voice question (maximum 20 seconds)." }, 400);
        if (!["audio/webm", "audio/mp4", "audio/wav", "audio/ogg", "audio/mpeg", "audio/aac"].includes(mimeType)) return respond({ error: "This audio format is not supported on this device." }, 415);
        const age = body.ageBand === "5–7" ? "5–7" : "9–12";
        const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 2500) : "";
        const history = Array.isArray(body.history) ? body.history.slice(-8).filter((m: any) => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string").map((m: any) => ({ role: m.role, content: m.content.slice(0, 900) })) : [];
        const transcription: any = await env.AI.run(TRANSCRIPTION_MODEL, { audio: audioBase64, task: "transcribe", language: "en", vad_filter: true });
        const transcript = String(transcription?.text || transcription?.transcription_info?.text || "").trim().slice(0, 1000);
        if (!transcript) return respond({ error: "I couldn't hear a clear question. Please try speaking a little closer to the microphone." }, 422);
        const system = "You are the Club House Guide, a patient, child-safe voice learning companion for The Ukaegbu’s Club House. The learner is aged " + age + ". Respond naturally as if speaking aloud. Use short, clear sentences. For ages 5–7 use concrete examples and one idea at a time. For ages 9–12 explain cause and effect and encourage reasoning. Use the current lesson and recent conversation. Be accurate and inclusive, connect examples to Nigeria and the wider world, and never request personal information. Keep the spoken answer under 120 words.";
        const conversation = [...history.map((m: any) => `${m.role === "assistant" ? "Guide" : "Learner"}: ${m.content}`), `Learner (voice): ${transcript}\nCurrent learning context: ${context}`].join("\n\n");
        let answer = "";
        let provider = "Club House backup AI";
        if (env.GEMINI_API_KEY) {
          const gemini = await runGeminiModels(env.GEMINI_API_KEY, conversation, system);
          if (gemini) { answer = gemini.answer; provider = "Google Gemini"; }
        }
        if (!answer) answer = await runFallback(env, [{ role: "system", content: system }, { role: "system", content: "CURRENT LEARNING CONTEXT: " + context }, ...history, { role: "user", content: transcript }], 240);
        answer = answer.slice(0, 1500);
        const generated = await env.AI.run(VOICE_MODEL, { text: answer, speaker: age === "5–7" ? "luna" : "asteria", encoding: "mp3" }, { returnRawResponse: true });
        const audioResponse = generated instanceof Response ? generated : new Response(generated);
        const audioBytes = new Uint8Array(await audioResponse.arrayBuffer());
        if (!audioBytes.length) throw new Error("The voice guide could not create an audio reply.");
        return respond({ transcript, answer, audioBase64: bytesToBase64(audioBytes), mimeType: "audio/mpeg", provider, speechProvider: "Cloudflare Deepgram Aura-2" });
      }
      if (pathname === "/api/voice") {
        const text = String(body.text || "").trim().slice(0, 1800);
        if (!text) return respond({ error: "Text is required." }, 400);
        const audio = await env.AI.run(VOICE_MODEL, { text, speaker: "luna", encoding: "mp3" }, { returnRawResponse: true });
        const stream = audio instanceof Response ? audio.body : audio;
        if (!stream) throw new Error("No audio returned.");
        console.log(JSON.stringify({event:"api_response",requestId,path:pathname,status:200,durationMs:Date.now()-startedAt}));
        return new Response(stream, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Request-ID": requestId } });
      }
      if (pathname === "/api/chess-opponent") {
        const moves = Array.isArray(body.legalMoves) ? body.legalMoves.slice(0, 100).map((x: any) => String(x).slice(0, 8)) : [];
        if (!moves.length) return respond({ error: "Legal moves are required." }, 400);
        const prompt = "Choose exactly one legal chess move from this list: " + JSON.stringify(moves) + ". Position: " + String(body.fen || "").slice(0, 120) + ". Return only the move.";
        const reply = await runFallback(env, [{ role: "system", content: "You are a kind chess coach. Choose only a supplied legal move." }, { role: "user", content: prompt }], 80);
        const move = moves.find((m: string) => reply.includes(m));
        return respond({ move: move || moves[0], source: move ? "cloudflare-ai" : "legal-fallback" });
      }

      const question = String(body.question || "").trim().slice(0, 1000);
      if (!question) return respond({ error: "Write or speak a question first." }, 400);
      const age = body.ageBand === "5–7" ? "5–7" : "9–12";
      const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 4000) : "";
      const history = Array.isArray(body.history) ? body.history.slice(-12).filter((m: any) => ["user", "assistant"].includes(m?.role) && typeof m?.content === "string").map((m: any) => ({ role: m.role, content: m.content.slice(0, 1100) })) : [];
      const system = "You are the Club House Guide, a patient, child-safe learning companion for The Ukaegbu’s Club House. The learner is aged " + age + ". Use the recent conversation and current app, lesson and game context together; do not answer as an isolated chatbot. Refer back to the learner’s reasoning, gently correct misconceptions, explain why, and adapt the next step. For ages 5–7 use concrete examples and short sentences. For ages 9–12 explain deeper cause and effect, compare ideas and encourage evidence. Support reading, pronunciation, language practice, maths, science, coding, game strategy and creative reflection. Keep answers accurate, inclusive and relevant to Nigeria and the wider world. Never request personal information, claim to see material not supplied, or claim to be human. Teach methods rather than doing assessed homework. Keep answers concise and readable.";
      const conversation = [...history.filter((m: any) => !(m.role === "user" && m.content === question)).map((m: any) => `${m.role === "assistant" ? "Guide" : "Learner"}: ${m.content}`), `Learner: ${question}\nCurrent learning context: ${context}`].join("\n\n");
      if (env.GEMINI_API_KEY) {
        const gemini = await runGeminiModels(env.GEMINI_API_KEY, conversation, system);
        if (gemini) return respond({ answer: gemini.answer, provider: "Google Gemini", model: gemini.model, tier: "free-tier", contextUsed: Boolean(context), historyTurns: history.length });
      }
      const answer = await runFallback(env, [{ role: "system", content: system }, { role: "system", content: "CURRENT APP CONTEXT: " + context }, ...history, { role: "user", content: question }], 900);
      return respond({ answer, provider: "Club House backup AI", model: FALLBACK_MODEL, geminiConfigured: Boolean(env.GEMINI_API_KEY), fallbackReason: env.GEMINI_API_KEY ? "Gemini is temporarily unavailable; the independent backup answered." : undefined, contextUsed: Boolean(context), historyTurns: history.length });
    } catch (error) {
      return respond({ error: error instanceof Error ? error.message : "The learning service is temporarily unavailable." }, 503);
    }
  }
};
