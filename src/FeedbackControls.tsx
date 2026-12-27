import { useEffect, useState } from "react";
import { playChime, playUiTick } from "./sounds";

type FeedbackPreferences = { sound: boolean; haptics: boolean; theme: "warm" | "meadow" | "lavender"; iconStyle: "classic" | "soft" | "minimal"; fontScale: "compact" | "standard" | "large"; fontStyle: "rounded" | "editorial" | "system" };
const STORAGE_KEY = "ukaegbu-feedback-preferences";
const DEFAULTS: FeedbackPreferences = { sound: true, haptics: true, theme: "warm", iconStyle: "classic", fontScale: "standard", fontStyle: "rounded" };

function readPreferences(): FeedbackPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") as Partial<FeedbackPreferences> | null;
    return { sound: saved?.sound ?? DEFAULTS.sound, haptics: saved?.haptics ?? DEFAULTS.haptics, theme: saved?.theme ?? DEFAULTS.theme, iconStyle: saved?.iconStyle ?? DEFAULTS.iconStyle, fontScale: saved?.fontScale ?? DEFAULTS.fontScale, fontStyle: saved?.fontStyle ?? DEFAULTS.fontStyle };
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
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); } catch {}
    window.dispatchEvent(new CustomEvent("clubhouse-feedback-preferences-change", { detail: preferences }));
    document.documentElement.dataset.clubhouseTheme = preferences.theme;
    document.documentElement.dataset.clubhouseIconStyle = preferences.iconStyle;
    document.documentElement.dataset.clubhouseFontScale = preferences.fontScale;
    document.documentElement.dataset.clubhouseFontStyle = preferences.fontStyle;
  }, [preferences]);

  useEffect(() => {
    if (appearanceOpen) document.documentElement.dataset.appearanceOpen = "true";
    else document.documentElement.removeAttribute("data-appearance-open");
    return () => document.documentElement.removeAttribute("data-appearance-open");
  }, [appearanceOpen]);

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
    const handleKeyboardClick = (event: MouseEvent) => { if (event.detail === 0) handleFeedback(event); };
    document.addEventListener("pointerdown", handleFeedback, { capture: true });
    document.addEventListener("click", handleKeyboardClick);
    window.addEventListener("clubhouse-set-feedback-preference", handleGamePreference);
    window.addEventListener("clubhouse-feedback-action", handleActionFeedback);
    return () => {
      document.removeEventListener("pointerdown", handleFeedback, { capture: true });
      document.removeEventListener("click", handleKeyboardClick);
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

  return <div className="lh-feedback-controls" role="group" aria-label="Sound, touch and appearance settings">
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.sound} aria-label={preferences.sound ? "Sound on" : "Sound off"} title="Toggle sound" onClick={() => toggle("sound")}>
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.sound ? "♪" : "∅"}</span>
    </button>
    <button type="button" className="lh-feedback-toggle" aria-pressed={preferences.haptics} onClick={event => toggle("haptics", event.currentTarget)} aria-label={preferences.haptics ? "Touch feedback on; vibration where supported" : "Touch feedback off"} title="Toggle touch feedback">
      <span aria-hidden="true" className="lh-feedback-glyph">{preferences.haptics ? "⌁" : "—"}</span>
    </button>
    <div className="lh-appearance-control">
      <button type="button" className="lh-feedback-toggle lh-appearance-trigger" aria-expanded={appearanceOpen} aria-controls="lh-appearance-popover" aria-label="Appearance settings" title="Change theme and icon style" onClick={() => setAppearanceOpen(value => !value)}>
        <span aria-hidden="true" className="lh-feedback-glyph">◐</span>
      </button>
      {appearanceOpen && <div className="lh-appearance-popover" id="lh-appearance-popover" role="group" aria-label="Appearance preferences">
        <label>Colour theme<select value={preferences.theme} onChange={event => setPreferences(current => ({...current,theme:event.target.value as FeedbackPreferences["theme"]}))}>
          <option value="warm">Warm paper</option><option value="meadow">Meadow</option><option value="lavender">Lavender</option>
        </select></label>
        <label>Icon style<select value={preferences.iconStyle} onChange={event => setPreferences(current => ({...current,iconStyle:event.target.value as FeedbackPreferences["iconStyle"]}))}>
          <option value="classic">Classic</option><option value="soft">Soft rounded</option><option value="minimal">Minimal</option>
        </select></label>
        <label>Text size<select value={preferences.fontScale} onChange={event => setPreferences(current => ({...current,fontScale:event.target.value as FeedbackPreferences["fontScale"]}))}>
          <option value="compact">Compact</option><option value="standard">Standard</option><option value="large">Large</option>
        </select></label>
        <label>Font style<select value={preferences.fontStyle} onChange={event => setPreferences(current => ({...current,fontStyle:event.target.value as FeedbackPreferences["fontStyle"]}))}>
          <option value="rounded">Rounded</option><option value="editorial">Editorial</option><option value="system">System</option>
        </select></label>
        <button type="button" className="lh-appearance-close" onClick={() => setAppearanceOpen(false)}>Close</button>
      </div>}
    </div>
  </div>;
}
