interface AssetBinding { fetch(request: Request): Promise<Response> }
interface Env { ASSETS: AssetBinding; GEMINI_API_KEY?: string }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});
async function googleRequest(env: Env, path: string, body: unknown) {
  if (!env.GEMINI_API_KEY) throw new Error("Gemini is not configured. Add GEMINI_API_KEY as a Cloudflare Worker secret.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.message || "Gemini request failed (" + res.status + ").");
    return data;
  } finally { clearTimeout(timer); }
}
const textModel = "gemini-3.8-flash";
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, geminiConfigured: Boolean(env.GEMINI_API_KEY), routes: ["/api/tutor", "/api/voice", "/api/chess-opponent"], ttsModel: "gemini-3.8-flash-tts" });
    }
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ error: "Use POST for this endpoint." }, 405);
    if (!["/api/tutor", "/api/voice", "/api/chess-opponent"].includes(url.pathname)) return json({ error: "Not found." }, 404);
    let raw = "";
    try { raw = await request.text(); } catch { return json({ error: "Could not read request." }, 400); }
    if (new TextEncoder().encode(raw).byteLength > 12000) return json({ error: "Request is too large." }, 413);
    let body: any;
    try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON." }, 400); }
    try {
      if (url.pathname === "/api/chess-opponent") {
        const fen = String(body.fen || "").slice(0, 120);
        const moves = Array.isArray(body.legalMoves) ? body.legalMoves.slice(0, 80).map((m: any) => String(m).slice(0, 8)) : [];
        if (!fen || !moves.length) return json({ error: "A chess position and legal moves are required." }, 400);
        const prompt = "You are the Black-side chess opponent in a friendly educational game for a child aged " + (body.ageBand === "5–7" ? "5–7" : "9–12") + ". Choose exactly one move from this legal move list: " + JSON.stringify(moves) + ". Position (FEN): " + fen + ". Play sensibly but kindly. Return only JSON with key move whose value is exactly one supplied legal move.";
        const data: any = await googleRequest(env, "models/" + textModel + ":generateContent", {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 80, responseMimeType: "application/json" }
        });
        const rawMove = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("").trim() || "";
        let move = "";
        try { move = JSON.parse(rawMove).move; } catch {}
        let source = "gemini";
        if (!moves.includes(move)) { move = moves[Math.floor(Math.random() * moves.length)]; source = "legal-fallback"; }
        return json({ move, source });
      }
      if (url.pathname === "/api/tutor") {
        const question = String(body.question || "").trim().slice(0, 600);
        if (!question) return json({ error: "Write a question first." }, 400);
        const age = body.ageBand === "5–7" ? "5–7" : "9–12";
        const lesson = String(body.lesson || "").slice(0, 350);
        const game = String(body.game || "").slice(0, 100);
        const prompt = "You are a warm, patient learning companion inside The Ukaegbu’s Club House for children aged " + age + ". Explain with short, age-appropriate sentences, define new words and use an encouraging tone. For pronunciation questions, give syllable breaks and simple sound guidance. For game questions, teach strategy without making moves secretly. Ask one helpful follow-up question when useful. Stay within school learning and the current game. Never request a child’s name, location, contact details or other personal information. Do not pretend to be human. Teach homework reasoning rather than simply completing assignments. Current lesson: " + lesson + ". Current game: " + game + ". Child question: " + question;
        const data: any = await googleRequest(env, "models/" + textModel + ":generateContent", {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 450 }
        });
        const answer = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("").trim();
        if (!answer) throw new Error("Gemini did not return a text answer.");
        return json({ answer });
      }
      const spokenText = String(body.text || "").trim().slice(0, 650);
      if (!spokenText) return json({ error: "Provide a word or short passage to read." }, 400);
      // Gemini 2.5 preview TTS was retired; use the current 3.8 TTS Interactions API.
      const speech = await googleRequest(env, "interactions", {
        model: "gemini-3.8-flash-tts",
        input: [{ type: "user_input", content: [{
          type: "text",
          text: spokenText,
          annotations: [{ type: "speech_metadata", style: "Warm, clear, friendly English pronunciation for a young learner. Speak at a gentle, steady pace." }]
        }] }],
        response_format: { type: "audio" },
        generation_config: { speech_config: [{ voice: "Kore" }] }
      });
      const audio = speech.output_audio?.data || speech.steps?.flatMap((s: any) => s.type === "model_output" ? (s.content || []) : []).find((p: any) => p.type === "audio" && p.data)?.data;
      if (!audio) throw new Error("Gemini returned no speech audio.");
      return json({ audio, mimeType: "audio/wav" });
    } catch (e) {
      const message = e instanceof Error ? e.message : "Gemini service error.";
      return json({ error: message.includes("aborted") ? "Gemini took too long to respond. Please try again." : message }, 503);
    }
  }
};
