import { useEffect, useState } from "react";
import { playChime, playUiTick } from "./sounds";

type FeedbackPreferences = { sound: boolean; haptics: boolean };
const STORAGE_KEY = "ukaegbu-feedback-preferences";
const DEFAULTS: FeedbackPreferences = { sound: true, haptics: true };

function readPreferences(): FeedbackPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<FeedbackPreferences> | null;
    return { sound: saved?.sound ?? DEFAULTS.sound, haptics: saved?.haptics ?? DEFAULTS.haptics };
  } catch { return DEFAULTS; }
}

function tactileFallback(target: HTMLElement) {
  target.classList.remove("lh-feedback-pulse");
  void target.offsetWidth;
  target.classList.add("lh-feedback-pulse");
  window.setTimeout(() => target.classList.remove("lh-feedback-pulse"), 220);
}

export default function FeedbackControls() {
  const [preferences, setPreferences] = useState<FeedbackPreferences>(readPreferences);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch {}
  }, [preferences]);

  useEffect(() => {
    const handleFeedback = (event: MouseEvent) => {
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const control = origin.closest<HTMLElement>("button,a,[role=button],summary,input[type=checkbox],select");
      if (!control || control.classList.contains("lh-feedback-toggle")) return;
      const feedback = control.dataset.feedback ?? control.closest<HTMLElement>("[data-feedback]")?.dataset.feedback;
      if (feedback === "none") return;
      const kind = feedback === "success" ? "success" : "tap";
      if (preferences.sound) kind === "success" ? playChime("success") : playUiTick();
      if (preferences.haptics) {
        let vibrated = false;
        try {
          if ("vibrate" in navigator) vibrated = navigator.vibrate(kind === "success" ? [12, 28, 18] : 9);
        } catch {}
        if (!vibrated) tactileFallback(control);
      }
    };
    document.addEventListener("click", handleFeedback);
    return () => document.removeEventListener("click", handleFeedback);
  }, [preferences]);

  function toggle(key: keyof FeedbackPreferences) {
    setPreferences(current => {
      const next = { ...current, [key]: !current[key] };
      if (key === "sound" && next.sound) playChime("success");
      if (key === "haptics" && next.haptics && "vibrate" in navigator) {
        try { navigator.vibrate(12); } catch {}
      }
      return next;
    });
  }

  return <div className="lh-feedback-controls" role="group" aria-label="Sound and touch feedback">
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.sound} onClick={() => toggle("sound")} title={preferences.sound ? "Turn sounds off" : "Turn sounds on"}>
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.sound ? "♪" : "∅"}</span><span>Sound {preferences.sound ? "on" : "off"}</span>
    </button>
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.haptics} onClick={() => toggle("haptics")} title={preferences.haptics ? "Turn touch feedback off" : "Turn touch feedback on"} aria-label={preferences.haptics ? "Touch feedback on; vibration where supported" : "Touch feedback off"}>
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.haptics ? "⌁" : "—"}</span><span>Touch {preferences.haptics ? "on" : "off"}</span>
    </button>
  </div>;
}
