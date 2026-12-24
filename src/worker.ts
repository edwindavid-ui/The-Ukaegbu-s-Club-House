interface AssetBinding { fetch(request: Request): Promise<Response> }
interface AIChatBinding { run(model: string, input: unknown, options?: unknown): Promise<any> }
interface Env { ASSETS: AssetBinding; AI: AIChatBinding }
const MODEL = "@cf/zai-org/glm-4.7-flash";
const VOICE_MODEL = "@cf/deepgram/aura-2-en";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
function outputText(data: any): string {
  if (typeof data === "string") return data.trim();
  return String(data?.response ?? data?.choices?.[0]?.message?.content ?? data?.result?.response ?? "").trim();
}
async function askAI(env: Env, system: string, prompt: string, maxTokens = 700): Promise<string> {
  const result = await env.AI.run(MODEL, {
    messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
    max_tokens: maxTokens,
    temperature: 0.55,
    chat_template_kwargs: { enable_thinking: false }
  });
  const answer = outputText(result);
  if (!answer) throw new Error("The learning service returned an empty answer. Please try again.");
  return answer;
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") return json({ ok: true, aiConfigured: Boolean(env.AI), provider: "Cloudflare Workers AI", model: MODEL, voice: VOICE_MODEL, voiceProvider: "Deepgram Aura-2", routes: ["/api/tutor", "/api/voice", "/api/chess-opponent"] });
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ error: "Use POST for this endpoint." }, 405);
    if (!["/api/tutor", "/api/voice", "/api/chess-opponent", "/api/live-token"].includes(url.pathname)) return json({ error: "Not found." }, 404);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return json({ error: "This request is not allowed from this website." }, 403);
    let raw = "";
    try { raw = await request.text(); } catch { return json({ error: "Could not read request." }, 400); }
    if (new TextEncoder().encode(raw).byteLength > 12000) return json({ error: "Request is too large." }, 413);
    let body: any;
    try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON." }, 400); }
    if (url.pathname === "/api/voice") {
      const text = String(body.text || "").trim().slice(0, 1200);
      if (!text) return json({ error: "Text is required for speech." }, 400);
      try {
        const audio = await env.AI.run(VOICE_MODEL, { text, speaker: "luna", encoding: "mp3" }, { returnRawResponse: true });
        const stream = audio instanceof Response ? audio.body : audio;
        if (!stream) throw new Error("The voice service returned no audio.");
        return new Response(stream, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
      } catch (error) {
        const message = error instanceof Error ? error.message : "The voice service is temporarily unavailable.";
        return json({ error: message }, 503);
      }
    }
    if (url.pathname === "/api/live-token") return json({ error: "Live provider sessions are not used. Use voice Q&A in the Voice Lab instead." }, 410);
    try {
      if (url.pathname === "/api/chess-opponent") {
        const fen = String(body.fen || "").slice(0, 120);
        const moves = Array.isArray(body.legalMoves) ? body.legalMoves.slice(0, 80).map((m: any) => String(m).slice(0, 8)) : [];
        if (!fen || !moves.length) return json({ error: "A chess position and legal moves are required." }, 400);
        const prompt = "You are the Black-side chess opponent in a friendly educational game for a child aged " + (body.ageBand === "5â7" ? "5â7" : "9â12") + ". Choose exactly one move from this legal move list: " + JSON.stringify(moves) + ". Position (FEN): " + fen + ". Play sensibly but kindly. Return only JSON with key move whose value is exactly one supplied legal move.";
        const answer = await askAI(env, "You are a precise chess move selector. Follow the requested output format exactly.", prompt, 120);
        let move = "";
        try { move = JSON.parse(answer.replace(/^```(?:json)?\s*|\s*```$/g, "")).move; } catch { const match = answer.match(/\b[a-h][1-8][a-h][1-8][qrbn]?\b/); move = match?.[0] || ""; }
        if (!moves.includes(move)) return json({ move: moves[Math.floor(Math.random() * moves.length)], source: "legal-fallback" });
        return json({ move, source: "cloudflare-ai" });
      }
      if (url.pathname === "/api/tutor") {
        const question = String(body.question || "").trim().slice(0, 600);
        if (!question) return json({ error: "Write a question first." }, 400);
        const age = body.ageBand === "5â7" ? "5â7" : "9â12";
        const lesson = String(body.lesson || "").slice(0, 350);
        const game = String(body.game || "").slice(0, 100);
        const system = "You are a warm, patient learning companion inside The Ukaegbuâs Club House for children aged " + age + ". Explain with short, age-appropriate sentences, define new words and use an encouraging tone. For pronunciation questions, give syllable breaks and simple sound guidance. For game questions, teach strategy without making moves secretly. Ask one helpful follow-up question when useful. Stay within school learning and the current game. Never request a child's name, location, contact details or other personal information. Do not pretend to be human. Teach homework reasoning rather than simply completing assignments.";
        const answer = await askAI(env, system, "Current lesson: " + lesson + ". Current game: " + game + ". Child question: " + question, 700);
        return json({ answer });
      }
      return json({ error: "This feature is unavailable." }, 404);
    } catch (e) {
      const message = e instanceof Error ? e.message : "The learning service is temporarily unavailable.";
      return json({ error: message.includes("aborted") ? "The learning service took too long. Please try again." : message }, 503);
    }
  }
};
