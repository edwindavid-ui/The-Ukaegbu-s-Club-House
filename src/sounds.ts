let sharedAudioContext: AudioContext | null = null;

export function playChime(kind: "tap" | "success" = "tap"): void {
  if (typeof window === "undefined" || !window.AudioContext) return;
  try {
    sharedAudioContext ??= new window.AudioContext();
    const context = sharedAudioContext;
    if (context.state === "suspended") void context.resume();
    const notes = kind === "success" ? [523.25, 659.25, 783.99] : [659.25, 880];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * (kind === "success" ? 0.085 : 0.055);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(kind === "success" ? 0.035 : 0.022, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === "success" ? 0.26 : 0.18));
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + (kind === "success" ? 0.27 : 0.19));
    });
  } catch {
    // Sound is an enhancement only; a blocked audio context must never block learning.
  }
}

export function playUiTick(): void {
  if (typeof window === "undefined" || !window.AudioContext) return;
  try {
    sharedAudioContext ??= new window.AudioContext();
    const context = sharedAudioContext;
    if (context.state === "suspended") void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(520, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.012, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.065);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.07);
  } catch {
    // Optional UI sound; never block an interaction.
  }
}
