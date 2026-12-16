// Synthesized clockwork sounds — no audio files, everything is WebAudio.
// A soft tick under the game, pentatonic chimes for finds, a low thunk
// for misclicks and a little music-box arpeggio when a level clears.

let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  if (!enabled) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Pentatonic ladder so chained finds climb musically.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];

export function sfxFind(combo) {
  const base = LADDER[Math.min(combo, LADDER.length - 1)];
  tone(base, 0.55, 'sine', 0.16);
  tone(base * 2, 0.35, 'sine', 0.05);
  tone(base * 3, 0.2, 'triangle', 0.02);
}

export function sfxMiss() {
  tone(140, 0.22, 'triangle', 0.14);
  tone(98, 0.3, 'sine', 0.12, 0.02);
}

export function sfxHint() {
  tone(1567.98, 0.4, 'sine', 0.08);
  tone(2093.0, 0.5, 'sine', 0.06, 0.09);
}

export function sfxTick() {
  tone(1900, 0.03, 'square', 0.012);
}

export function sfxClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone(f, 0.7, 'sine', 0.13, i * 0.11);
    tone(f * 2, 0.4, 'sine', 0.04, i * 0.11);
  });
}

export function sfxBell() {
  // The great bell: a struck partial stack, struck twice.
  for (const when of [0, 0.85]) {
    tone(329.63, 1.6, 'sine', 0.16, when);
    tone(659.25, 1.1, 'sine', 0.07, when);
    tone(987.77, 0.7, 'sine', 0.04, when);
    tone(1318.5, 0.45, 'sine', 0.02, when);
  }
}
