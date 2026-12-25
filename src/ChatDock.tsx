import { useEffect, useMemo, useRef, useState } from "react";

type AgeBand = "explorers" | "innovators";
type Message = { role: "user" | "assistant"; content: string };
type Props = { ageBand: AgeBand; context: Record<string, string> };
const suggestions = ["Explain this simply", "Give me a fun fact", "Quiz me on this"];

export default function ChatDock({ ageBand, context }: Props) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const bottom = useRef<HTMLDivElement>(null);
  const age = ageBand === "explorers" ? "5–7" : "9–12";
  const contextLabel = useMemo(() => context.lessonTitle || context.pageLabel || "the Club House", [context]);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy, open]);
  useEffect(() => {
    const prefill = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail) { setQuestion(detail); setOpen(true); }
    };
    const show = () => setOpen(true);
    window.addEventListener("clubhouse-prefill-question", prefill);
    window.addEventListener("clubhouse-open-guide", show);
    return () => {
      window.removeEventListener("clubhouse-prefill-question", prefill);
      window.removeEventListener("clubhouse-open-guide", show);
    };
  }, []);

  async function ask(value = question) {
    const q = value.trim();
    if (!q || busy) return;
    const next = [...messages, { role: "user" as const, content: q }];
    setMessages(next); setQuestion(""); setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/tutor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q, ageBand: age, history: messages.slice(-8),
          context: {
            ...context, page: context.pageLabel || "Club House",
            lesson: context.lessonTitle || "", lessonSummary: context.lessonIntro || "",
            instruction: "Use the current page and lesson context when relevant. Ask a short follow-up when the learner's meaning is unclear. Give one manageable next action, explain unfamiliar words, and never assume the learner has completed an activity."
          }
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The guide is having trouble connecting. Please try again.");
      setMessages([...next, { role: "assistant", content: data.answer || "I couldn't make an answer just yet. Try asking another way." }]);
    } catch (err) {
      setMessages(next); setError(err instanceof Error ? err.message : "Connection problem. Please try again.");
    } finally { setBusy(false); }
  }

  async function startVoice() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError("Voice recording is not supported here. You can type your question instead."); return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(type => MediaRecorder.isTypeSupported(type));
      const media = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recorder.current = media; chunks.current = [];
      media.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      media.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
        if (blob.size > 3_000_000) { setError("That recording is too large. Please try a shorter question."); return; }
        setBusy(true);
        try {
          const audioBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
            reader.onerror = reject; reader.readAsDataURL(blob);
          });
          const response = await fetch("/api/v1/voice-chat", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64, mimeType: blob.type.split(";")[0], ageBand: age, context, history: messages.slice(-6) })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "I couldn't hear that clearly. Try again or type your question.");
          const transcript = data.transcript?.trim();
          const next = [...messages, { role: "user" as const, content: transcript || "Voice question" }, { role: "assistant" as const, content: data.answer || "I couldn't understand that recording." }];
          setMessages(next);
          if (data.audioBase64) {
            const audio = new Audio("data:" + (data.mimeType || "audio/wav") + ";base64," + data.audioBase64);
            await audio.play().catch(() => {});
          }
        } catch (err) { setError(err instanceof Error ? err.message : "Voice connection problem."); }
        finally { setBusy(false); }
      };
      media.start(); setRecording(true);
      window.setTimeout(() => { if (media.state === "recording") { media.stop(); setRecording(false); } }, 12000);
    } catch { setError("Microphone access was blocked. Ask a trusted adult to help with permission, or type your question."); }
  }
  function stopVoice() { if (recorder.current?.state === "recording") recorder.current.stop(); setRecording(false); }

  return <aside className={"nc-guide-dock " + (open ? "is-open" : "")} aria-label="Club House learning guide">
    {!open ? <button className="nc-guide-launch" onClick={() => setOpen(true)} aria-expanded="false"><span className="nc-guide-orb" aria-hidden="true"><i/><i/><i/></span><span><b>Ask the Guide</b><small>Here whenever you need help</small></span><span className="nc-guide-launch-arrow" aria-hidden="true">↗</span></button> :
      <section className="nc-guide-panel" aria-label="Chat with the Club House Guide">
        <header className="nc-guide-head"><span className="nc-guide-orb" aria-hidden="true"><i/><i/><i/></span><span><b>Your learning guide</b><small>Exploring: {contextLabel}</small></span><button type="button" onClick={() => setOpen(false)} aria-label="Minimise learning guide">−</button></header>
        <div className="nc-guide-messages" aria-live="polite">
          {messages.length === 0 && <div className="nc-guide-welcome"><b>Hello, curious mind.</b><p>I can help with what you're learning right now. Ask me to explain, give you a hint, or make a little challenge.</p><div className="nc-guide-suggestions">{suggestions.map(item => <button key={item} onClick={() => void ask(item)}>{item}</button>)}</div></div>}
          {messages.map((message, index) => <article key={index} className={"nc-guide-message " + message.role}><span>{message.role === "assistant" ? "GUIDE" : "YOU"}</span><p>{message.content}</p>{message.role === "assistant" && <button onClick={() => { const speech = new SpeechSynthesisUtterance(message.content); speech.lang = "en-GB"; speechSynthesis.cancel(); speechSynthesis.speak(speech); }}>Read aloud</button>}</article>)}
          {busy && <p className="nc-guide-thinking" role="status">Thinking about that…</p>}
          {error && <p className="nc-error" role="alert">{error}</p>}<div ref={bottom}/>
        </div>
        <form className="nc-guide-compose" onSubmit={event => { event.preventDefault(); void ask(); }}>
          <label className="nc-sr" htmlFor="nc-guide-question">Ask the learning guide</label>
          <textarea id="nc-guide-question" rows={2} maxLength={1200} value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about what you're exploring…" onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void ask(); } }} />
          <div><button type="button" className={recording ? "recording" : ""} onClick={recording ? stopVoice : () => void startVoice()} disabled={busy}>{recording ? "Stop voice" : "Voice"}</button><button type="submit" disabled={busy || !question.trim()}>{busy ? "Thinking…" : "Send"}</button></div>
        </form>
        <p className="nc-guide-privacy">Don't share your full name, address, school or other private details. Ask a trusted adult before using the microphone.</p>
      </section>}
  </aside>;
}
