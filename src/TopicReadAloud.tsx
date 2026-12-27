import { useEffect, useRef, useState } from "react";
import { speakWithNaturalVoice, stopNaturalVoice } from "./naturalSpeech";
import "./read-aloud.css";

type Props = { text: string; ageBand: "5–7" | "9–12" };

export default function TopicReadAloud({ text, ageBand }: Props) {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const stoppedByLearnerRef = useRef(false);

  useEffect(() => () => {
    mountedRef.current = false;
    stoppedByLearnerRef.current = true;
    requestRef.current?.abort();
    audioRef.current?.pause();
    stopNaturalVoice();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
  }, []);

  function stop() {
    stoppedByLearnerRef.current = true;
    requestRef.current?.abort();
    requestRef.current = null;
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    audioRef.current = null;
    if (audioUrlRef.current) { URL.revokeObjectURL(audioUrlRef.current); audioUrlRef.current = null; }
    stopNaturalVoice();
    setLoading(false);
    setPlaying(false);
  }

  async function play() {
    if (loading || playing) { stop(); return; }
    setError("");
    stoppedByLearnerRef.current = false;
    setLoading(true);
    const controller = new AbortController();
    requestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 80000);
    try {
      let session = "guest";
      try {
        session = sessionStorage.getItem("clubhouse-guide-session") || crypto.randomUUID();
        sessionStorage.setItem("clubhouse-guide-session", session);
      } catch {}
      const response = await fetch("/api/v1/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "audio/wav", "X-Clubhouse-Session": session },
        body: JSON.stringify({ text: text.slice(0, 1800), ageBand }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.error || "Gemini could not prepare the lesson audio.");
      }
      const blob = await response.blob();
      if (!blob.size || !blob.type.includes("audio")) throw new Error("The voice service returned an invalid audio file.");
      if (controller.signal.aborted || !mountedRef.current || stoppedByLearnerRef.current) return;
      audioUrlRef.current = URL.createObjectURL(blob);
      const audio = new Audio(audioUrlRef.current);
      audioRef.current = audio;
      audio.onended = () => {
        if (audioRef.current === audio) audioRef.current = null;
        if (mountedRef.current) setPlaying(false);
      };
      audio.onerror = () => {
        if (mountedRef.current) { setPlaying(false); setError("The generated audio could not be played. Try again or use your device voice."); }
      };
      await audio.play();
      if (mountedRef.current) setPlaying(true);
    } catch (cause) {
      if (mountedRef.current && !stoppedByLearnerRef.current) {
        const usedNaturalVoice = await speakWithNaturalVoice(
          text,
          ageBand,
          () => { if (mountedRef.current) setPlaying(false); },
          () => { if (mountedRef.current) setPlaying(false); },
        );
        if (usedNaturalVoice) {
          setPlaying(true);
          setError("Gemini studio voice is unavailable right now. Your device's English voice is reading the lesson instead.");
        } else {
          setError(cause instanceof Error ? cause.message : "The lesson voice could not connect. Please try again.");
        }
      }
    } finally {
      window.clearTimeout(timeout);
      if (mountedRef.current) setLoading(false);
      if (requestRef.current === controller) requestRef.current = null;
    }
  }

  return <div className="nc-read-aloud">
    <button type="button" className="nc-read-aloud-button" onClick={() => void play()} aria-pressed={playing || loading} disabled={loading}>
      <svg className="nc-read-aloud-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
      <span className="nc-read-aloud-label">{loading ? "Preparing your lesson audio…" : playing ? "Stop reading" : "Read this lesson aloud"}</span>
    </button>
    <span className="nc-read-aloud-note" aria-live="polite">{error || (playing ? "The Club House Guide is reading this lesson." : "Gemini studio voice · You can stop at any time.")}</span>
  </div>;
}
