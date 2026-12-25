import { useEffect, useMemo, useRef, useState } from "react";
import { Glass, type GlassOptics } from "@samasante/liquid-glass";

const GUIDE_GLASS: Partial<GlassOptics> = { mapSize: 256, depth: 0.3, curvature: 0.42, strength: 0.18, dispersion: 0.2, bend: 0.38, bendWidth: 0.09, frost: 2.4, brightness: 0.16, specular: 1.2, sheen: 1, sheenWidth: 2.4, glow: 0.2, clipToShape: true, softEdge: true };

function GuideMascot() { return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 19 7 7l11 7M40 19l1-12-11 7" fill="#8dbb91" stroke="#47734e" strokeWidth="2" strokeLinejoin="round"/><path d="M7 24c0-10 7-17 17-17s17 7 17 17-7 17-17 17S7 34 7 24Z" fill="#d9ebd7" stroke="#47734e" strokeWidth="2"/><ellipse cx="17" cy="23" rx="6" ry="7" fill="#fff" stroke="#739779"/><ellipse cx="31" cy="23" rx="6" ry="7" fill="#fff" stroke="#739779"/><circle cx="18" cy="24" r="2.5" fill="#294b32"/><circle cx="30" cy="24" r="2.5" fill="#294b32"/><path d="m21 31 3 3 3-3" fill="#d49a53" stroke="#9a6a36" strokeWidth="1.5" strokeLinejoin="round"/></svg>; }

type AgeBand = "explorers" | "innovators";
type Message = { role: "user" | "assistant"; content: string };
type Props = { ageBand: AgeBand; context: Record<string, string> };
const suggestions = ["Explain this simply", "Give me a fun fact", "Quiz me on this"];

async function speakWithPreferredVoice(text: string, age: "5–7" | "9–12"): Promise<void> {
  const synth = window.speechSynthesis;
  let available = synth.getVoices();
  if (!available.length) {
    await new Promise<void>(resolve => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        synth.removeEventListener("voiceschanged", finish);
        resolve();
      };
      const timer = window.setTimeout(finish, 800);
      synth.addEventListener("voiceschanged", finish, { once: true });
    });
    available = synth.getVoices();
  }
  const voices = available.filter(voice => /^en([_-]|$)/i.test(voice.lang));
  const preferred = voices.find(voice => /samantha|ava|serena|moira|tessa|karen|fiona|zoe|susan|victoria|sonia|google uk english female/i.test(voice.name))
    || voices.find(voice => /enhanced|premium/i.test(voice.name))
    || voices.find(voice => /^en-GB/i.test(voice.lang))
    || voices[0];
  return new Promise((resolve, reject) => {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (preferred) { utterance.voice = preferred; utterance.lang = preferred.lang; }
    else utterance.lang = "en-GB";
    utterance.rate = age === "5–7" ? 0.9 : 0.96;
    utterance.pitch = 1.04;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error("Device speech playback failed."));
    synth.speak(utterance);
  });
}

export default function ChatDock({ ageBand, context }: Props) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const activeStream = useRef<MediaStream | null>(null);
  const cancelVoiceOnStop = useRef(false);
  const voiceTimer = useRef<number | null>(null);
  const playback = useRef<HTMLAudioElement | null>(null);
  const playbackUrl = useRef<string | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const audioSource = useRef<AudioBufferSourceNode | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const age = ageBand === "explorers" ? "5–7" : "9–12";
  const clientSession = useRef<string>("");
  if (!clientSession.current) {
    try { const key = "clubhouse-guide-session"; const existing = sessionStorage.getItem(key); clientSession.current = existing || crypto.randomUUID(); if (!existing) sessionStorage.setItem(key, clientSession.current); }
    catch { clientSession.current = crypto.randomUUID(); }
  }
  const sessionHeaders = () => ({ "Content-Type": "application/json", "X-Clubhouse-Session": clientSession.current });
  const contextLabel = useMemo(() => context.lessonTitle || context.pageLabel || "the Club House", [context]);

  useEffect(() => { const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; bottom.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" }); }, [messages, busy, open]);
  useEffect(() => () => {
    if (voiceTimer.current !== null) window.clearTimeout(voiceTimer.current);
    cancelVoiceOnStop.current = true;
    if (recorder.current?.state === "recording") recorder.current.stop();
    activeStream.current?.getTracks().forEach(track => track.stop());
    playback.current?.pause();
    audioSource.current?.stop();
    void audioContext.current?.close();
    if (playbackUrl.current) URL.revokeObjectURL(playbackUrl.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  function closeGuide() {
    if (recorder.current?.state === "recording") { cancelVoiceOnStop.current = true; recorder.current.stop(); }
    setRecording(false);
    playback.current?.pause();
    audioSource.current?.stop();
    if (playbackUrl.current) { URL.revokeObjectURL(playbackUrl.current); playbackUrl.current = null; }
    setVoiceReady(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setOpen(false);
  }

  async function speak(text: string) {
    setError("");
    setVoiceReady(false);
    playback.current?.pause();
    audioSource.current?.stop();
    if (playbackUrl.current) { URL.revokeObjectURL(playbackUrl.current); playbackUrl.current = null; }
    // Unlock Web Audio synchronously in the learner's tap before awaiting Gemini.
    let context: AudioContext | null = null;
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        context = audioContext.current || new AudioContextClass();
        audioContext.current = context;
        void context.resume();
      }
    } catch { context = null; }
    try {
      const response = await fetch("/api/v1/voice", {
        method: "POST", headers: { ...sessionHeaders(), Accept: "audio/wav" },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({ text: text.slice(0, 1800), ageBand: age })
      });
      if (!response.ok) { const detail = await response.json().catch(() => ({})); throw new Error(detail.error || "Voice playback is temporarily unavailable."); }
      const blob = await response.blob();
      if (!blob.size || !blob.type.includes("audio")) throw new Error("The voice service returned an invalid audio file.");
      if (context) {
        if (context.state !== "running") await context.resume();
        const buffer = await context.decodeAudioData(await blob.arrayBuffer());
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        audioSource.current = source;
        source.onended = () => { if (audioSource.current === source) audioSource.current = null; };
        source.start(0);
        return;
      }
      playbackUrl.current = URL.createObjectURL(blob);
      playback.current = new Audio(playbackUrl.current);
      await playback.current.play();
    } catch (err) {
      if ("speechSynthesis" in window) {
        await speakWithPreferredVoice(text, age);
        setError("The studio voice is temporarily unavailable, so the clearest available English voice on this device is being used.");
      } else setError(err instanceof Error ? err.message : "Audio playback is not supported in this browser.");
    }
  }
  async function playVoiceAnswer(text: string) {
    if (playbackUrl.current) {
      try {
        playback.current?.pause();
        const audio = new Audio(playbackUrl.current);
        playback.current = audio;
        await audio.play();
        return;
      } catch {
        if (playbackUrl.current) {
          URL.revokeObjectURL(playbackUrl.current);
          playbackUrl.current = null;
        }
      }
    }
    await speak(text);
  }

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
    setMessages(next); setQuestion(""); setBusy(true); setError(""); setVoiceReady(false);
    playback.current?.pause();
    if (playbackUrl.current) { URL.revokeObjectURL(playbackUrl.current); playbackUrl.current = null; }
    try {
      const response = await fetch("/api/v1/tutor", {
        method: "POST", headers: sessionHeaders(),
        signal: AbortSignal.timeout(45000),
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
      setJustSent(true); window.setTimeout(() => setJustSent(false), 1300);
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
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      activeStream.current = stream;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(type => MediaRecorder.isTypeSupported(type));
      const media = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      recorder.current = media; chunks.current = []; cancelVoiceOnStop.current = false;
      media.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      media.onerror = () => { cancelVoiceOnStop.current = true; if (voiceTimer.current !== null) { window.clearTimeout(voiceTimer.current); voiceTimer.current = null; } stream.getTracks().forEach(track => track.stop()); if (activeStream.current === stream) activeStream.current = null; setRecording(false); setError("The microphone recording stopped unexpectedly. Please try again or type your question."); };
      media.onstop = async () => {
        setRecording(false);
        stream.getTracks().forEach(track => track.stop());
        if (activeStream.current === stream) activeStream.current = null;
        if (voiceTimer.current !== null) { window.clearTimeout(voiceTimer.current); voiceTimer.current = null; }
        if (cancelVoiceOnStop.current) { chunks.current = []; return; }
        const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
        if (!blob.size) { setError("No audio was captured. Check microphone permission and try again."); return; }
        if (blob.size > 3_000_000) { setError("That recording is too large. Please try a shorter question."); return; }
        setBusy(true);
        try {
          const audioBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
            reader.onerror = reject; reader.readAsDataURL(blob);
          });
          const response = await fetch("/api/v1/voice-chat", {
            method: "POST", headers: sessionHeaders(),
            signal: AbortSignal.timeout(90000),
            body: JSON.stringify({ audioBase64, mimeType: blob.type.split(";")[0], ageBand: age, context, history: messages.slice(-6) })
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "I couldn't hear that clearly. Try again or type your question.");
          const transcript = data.transcript?.trim();
          const next = [...messages, { role: "user" as const, content: transcript || "Voice question" }, { role: "assistant" as const, content: data.answer || "I couldn't understand that recording." }];
          setMessages(next);
          if (playbackUrl.current) {
            URL.revokeObjectURL(playbackUrl.current);
            playbackUrl.current = null;
          }
          if (data.audioBase64) {
            // Decode once into a Blob URL instead of a large data: URL; revoke it on
            // the next playback or when the Guide unmounts.
            const binary = atob(data.audioBase64);
            const bytes = new Uint8Array(binary.length);
            for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
            const audioBlob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
            playbackUrl.current = URL.createObjectURL(audioBlob);
            setVoiceReady(true);
          } else if (data.answer) {
            // Playback must start from a fresh user gesture. The recording gesture
            // expires while the AI is processing, so expose a clear Play control.
            setVoiceReady(true);
          }
        } catch (err) { setError(err instanceof Error ? err.message : "Voice connection problem."); }
        finally { setBusy(false); }
      };
      media.start(); setRecording(true);
      voiceTimer.current = window.setTimeout(() => { if (media.state === "recording") { media.stop(); setRecording(false); } }, 12000);
    } catch { setError("Microphone access was blocked. Ask a trusted adult to help with permission, or type your question."); }
  }
  function stopVoice() { if (voiceTimer.current !== null) { window.clearTimeout(voiceTimer.current); voiceTimer.current = null; } if (recorder.current?.state === "recording") recorder.current.stop(); setRecording(false); }

  if (!open) return null;
  return <aside className="nc-guide-dock is-open" aria-label="Club House learning guide">
      <Glass className="nc-guide-panel-glass" optics={GUIDE_GLASS} style={{borderRadius:24,background:"rgba(249,252,248,.38)",boxShadow:"0 22px 70px rgba(21,42,28,.23)"}}><section className="nc-guide-panel" aria-label="Chat with the Club House Guide">
        <header className="nc-guide-head"><span className="nc-guide-orb" aria-hidden="true"><i/><i/><i/></span><span><b>Your learning guide</b><small>Exploring: {contextLabel}</small></span><button type="button" onClick={closeGuide} aria-label="Close learning guide">−</button></header>
        <div className="nc-guide-messages" aria-live="polite">
          {messages.length === 0 && <div className="nc-guide-welcome"><b>Hello, curious mind.</b><p>I can help with what you're learning right now. Ask me to explain, give you a hint, or make a little challenge.</p><div className="nc-guide-suggestions">{suggestions.map(item => <button key={item} onClick={() => void ask(item)}>{item}</button>)}</div></div>}
          {messages.map((message, index) => <article key={index} className={"nc-guide-message " + message.role}><span>{message.role === "assistant" ? "GUIDE" : "YOU"}</span><p>{message.content}</p>{message.role === "assistant" && <div className="nc-guide-message-actions">{index === messages.length - 1 && voiceReady && <button onClick={() => void playVoiceAnswer(message.content)}>Play voice answer</button>}<button onClick={() => void speak(message.content)}>Read aloud</button></div>}</article>)}
          {busy && <p className="nc-guide-thinking" role="status">Thinking about that…</p>}
          {error && <p className="nc-error" role="alert">{error}</p>}<div ref={bottom}/>
        </div>
        <form className="nc-guide-compose" onSubmit={event => { event.preventDefault(); void ask(); }}>
          <label className="nc-sr" htmlFor="nc-guide-question">Ask the learning guide</label>
          <textarea id="nc-guide-question" rows={2} maxLength={1200} value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about what you're exploring…" onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void ask(); } }} />
          <div><button type="button" className={recording ? "recording" : ""} onClick={recording ? stopVoice : () => void startVoice()} disabled={busy} aria-pressed={recording} aria-label={recording ? "Stop recording" : "Start voice question"}>{recording ? "Stop voice" : "Voice"}</button><button type="submit" className="nc-to-sent" disabled={busy || !question.trim()}>{busy ? "Thinking…" : justSent ? "Sent" : "Send"}</button></div>
        </form>
        <p className="nc-guide-privacy">Don't share your full name, address, school or other private details. Ask a trusted adult before using the microphone.</p>
      </section></Glass>
  </aside>;
}
