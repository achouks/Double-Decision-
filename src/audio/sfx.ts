/**
 * Tiny Web Audio sound effects. The AudioContext must be created from a user
 * gesture, so call unlockAudio() from a click (the Start button) first.
 */
let ctx: AudioContext | null = null;

export function unlockAudio(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSound(kind: 'good' | 'bad' | 'streak'): void {
  try {
    if (!ctx) return;
    if (kind === 'good') {
      tone(660, 0, 0.09, 'sine', 0.12);
      tone(880, 0.07, 0.12, 'sine', 0.12);
    } else if (kind === 'streak') {
      tone(660, 0, 0.08, 'sine', 0.12);
      tone(880, 0.07, 0.08, 'sine', 0.12);
      tone(1175, 0.14, 0.18, 'sine', 0.12);
    } else {
      tone(196, 0, 0.18, 'triangle', 0.14);
    }
  } catch {
    // Audio unavailable; stay silent.
  }
}
