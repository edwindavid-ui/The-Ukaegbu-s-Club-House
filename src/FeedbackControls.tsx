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
    window.dispatchEvent(new CustomEvent("clubhouse-feedback-preferences-change", { detail: preferences }));
  }, [preferences]);

  useEffect(() => {
    const handleFeedback = (event: MouseEvent) => {
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const control = origin.closest<HTMLElement>("button,a,[role=button],summary,input[type=checkbox],select,.world-canvas-wrap");
      if (!control || control.classList.contains("lh-feedback-toggle")) return;
      const feedback = control.dataset.feedback ?? control.closest<HTMLElement>("[data-feedback]")?.dataset.feedback;
      if (feedback === "none") return;
      const kind = feedback === "success" ? "success" : "tap";
      const inGame = Boolean(control.closest(".world-hub"));
      if (preferences.sound && !inGame) kind === "success" ? playChime("success") : playUiTick();
      if (preferences.haptics) {
        let vibrated = false;
        try {
          if ("vibrate" in navigator) vibrated = navigator.vibrate(kind === "success" ? [12, 28, 18] : 9);
        } catch {}
        if (!vibrated) tactileFallback(control);
      }
    };
    const handleGamePreference = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: keyof FeedbackPreferences; value?: boolean }>).detail;
      if (detail?.key && typeof detail.value === "boolean") {
        setPreferences(current => ({ ...current, [detail.key!]: detail.value! }));
      }
    };
    const handleActionFeedback = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: "tap" | "success"; target?: HTMLElement | null }>).detail;
      if (!preferences.haptics) return;
      let vibrated = false;
      try {
        if ("vibrate" in navigator) vibrated = navigator.vibrate(detail?.kind === "success" ? [12, 28, 18] : 9);
      } catch {}
      const target = detail?.target ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      if (!vibrated && target) tactileFallback(target);
    };
    document.addEventListener("click", handleFeedback);
    window.addEventListener("clubhouse-set-feedback-preference", handleGamePreference);
    window.addEventListener("clubhouse-feedback-action", handleActionFeedback);
    return () => {
      document.removeEventListener("click", handleFeedback);
      window.removeEventListener("clubhouse-set-feedback-preference", handleGamePreference);
      window.removeEventListener("clubhouse-feedback-action", handleActionFeedback);
    };
  }, [preferences]);

  function toggle(key: keyof FeedbackPreferences, target?: HTMLElement) {
    setPreferences(current => {
      const next = { ...current, [key]: !current[key] };
      if (key === "sound" && next.sound) playChime("success");
      if (key === "haptics" && next.haptics) {
        let vibrated = false;
        try { if ("vibrate" in navigator) vibrated = navigator.vibrate(12); } catch {}
        if (!vibrated && target) tactileFallback(target);
      }
      return next;
    });
  }

  return <div className="lh-feedback-controls" role="group" aria-label="Sound and touch feedback">
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.sound} aria-label={preferences.sound ? "Sound on" : "Sound off"} onClick={() => toggle("sound")} title={preferences.sound ? "Turn sounds off" : "Turn sounds on"}>
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.sound ? "♪" : "∅"}</span><span>Sound {preferences.sound ? "on" : "off"}</span>
    </button>
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.haptics} onClick={event => toggle("haptics", event.currentTarget)} title={preferences.haptics ? "Turn touch feedback off" : "Turn touch feedback on"} aria-label={preferences.haptics ? "Touch feedback on; vibration where supported" : "Touch feedback off"}>
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.haptics ? "⌁" : "—"}</span><span>Touch {preferences.haptics ? "on" : "off"}</span>
    </button>
  </div>;
}
