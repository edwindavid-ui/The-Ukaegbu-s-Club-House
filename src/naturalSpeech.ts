const preferredFemaleVoices = [
  "samantha", "ava", "serena", "moira", "tessa", "karen", "fiona",
  "zoe", "susan", "victoria", "siri female", "aria", "jenny", "libby",
  "google uk english female", "microsoft aria",
];

export function stopNaturalVoice(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakWithNaturalVoice(
  text: string,
  ageBand: "5–7" | "9–12",
  onEnd?: () => void,
  onError?: () => void,
): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    return false;
  }

  const synthesis = window.speechSynthesis;
  synthesis.cancel();
  let voices = synthesis.getVoices();
  if (!voices.length) {
    await new Promise<void>(resolve => {
      const timer = window.setTimeout(resolve, 900);
      const changed = () => {
        window.clearTimeout(timer);
        synthesis.removeEventListener("voiceschanged", changed);
        resolve();
      };
      synthesis.addEventListener("voiceschanged", changed, { once: true });
    });
    voices = synthesis.getVoices();
  }

  const englishVoices = voices.filter(voice => /^en([_-]|$)/i.test(voice.lang));
  const preferred = englishVoices.find(voice => {
    const name = voice.name.toLowerCase();
    return preferredFemaleVoices.some(preferredName => name.includes(preferredName));
  });
  const explicitlyFemale = englishVoices.find(voice => /female/i.test(voice.name));
  const voice = preferred || explicitlyFemale || englishVoices.find(candidate => candidate.default) || englishVoices[0];
  // Prefer named premium voices, but keep speech available when iOS only exposes
  // its standard English system voice.
  if (!voice) return false;

  const utterance = new SpeechSynthesisUtterance(text.slice(0, 1800));
  utterance.voice = voice;
  utterance.lang = voice.lang || "en-GB";
  utterance.rate = ageBand === "5–7" ? 0.93 : 0.98;
  utterance.pitch = 1.04;
  utterance.volume = 1;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.();
  synthesis.speak(utterance);
  return true;
}
