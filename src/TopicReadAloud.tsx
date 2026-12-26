import { useEffect, useRef, useState } from "react";
import { speakWithNaturalVoice, stopNaturalVoice } from "./naturalSpeech";

type Props = { text: string; ageBand: "5–7" | "9–12" };

export default function TopicReadAloud({ text, ageBand }: Props) {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const contextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const stoppedByLearnerRef = useRef(false);

  useEffect(() => () => {
    mountedRef.current = false;
    stoppedByLearnerRef.current = true;
    requestRef.current?.abort();
    try { sourceRef.current?.stop(); } catch {}
    stopNaturalVoice();
    void contextRef.current?.close();
  }, []);

  function stop() {
    stoppedByLearnerRef.current = true;
    requestRef.current?.abort();
    requestRef.current = null;
    try { sourceRef.current?.stop(); } catch {}
    stopNaturalVoice();
    sourceRef.current = null;
    setLoading(false);
    setPlaying(false);
  }

  async function play() {
    if (loading || playing) { stop(); return; }
    setError("");
    stoppedByLearnerRef.current = false;
    setLoading(true);
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
      setLoading(false);
      setError("Audio playback is not supported in this browser.");
      return;
    }
    try {
      const context = contextRef.current || new AudioContextClass();
      contextRef.current = context;
      void context.resume().catch(() => undefined);
      const controller = new AbortController();
      requestRef.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 25000);
      let response: Response;
      try {
        let session = "guest";
        try {
          session = sessionStorage.getItem("clubhouse-guide-session") || crypto.randomUUID();
          sessionStorage.setItem("clubhouse-guide-session", session);
        } catch {}
        response = await fetch("/api/v1/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "audio/wav", "X-Clubhouse-Session": session },
          body: JSON.stringify({ text: text.slice(0, 1800), ageBand }),
          signal: controller.signal,
        });
      } finally { window.clearTimeout(timeout); }
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.error || "The Club House voice is temporarily unavailable. Please try again.");
      }
      const blob = await response.blob();
      if (!blob.size || !blob.type.includes("audio")) throw new Error("The voice service returned an invalid audio file.");
      const buffer = await context.decodeAudioData(await blob.arrayBuffer());
      if (controller.signal.aborted || !mountedRef.current) return;
      if (context.state !== "running") await context.resume();
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      sourceRef.current = source;
      source.onended = () => {
        if (sourceRef.current === source) sourceRef.current = null;
        if (mountedRef.current) setPlaying(false);
      };
      source.start(0);
      setPlaying(true);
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
          setError("Studio voice is temporarily at capacity. Using the best natural English voice available on this device.");
        } else {
          setError(cause instanceof Error ? cause.message : "The studio voice could not connect. Trying your device voice instead.");
        }
      }
    } finally {
      if (mountedRef.current) setLoading(false);
      requestRef.current = null;
    }
  }

  return <div className="nc-read-aloud">
    <button type="button" className="nc-read-aloud-button" onClick={() => void play()} aria-pressed={playing || loading} disabled={loading}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
      {loading ? "Preparing your lesson audio…" : playing ? "Stop reading" : "Read this lesson aloud"}
    </button>
    <span className="nc-read-aloud-note" aria-live="polite">{error || (playing ? "The Club House Guide is reading this lesson." : "Natural studio voice · You can stop at any time.")}</span>
  </div>;
}
