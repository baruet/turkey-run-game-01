// audio.js: all sound is synthesized with WebAudio — no audio files, no
// network. Every cue the game needs: gobble, jump, corn pickup, oven roar,
// knife whoosh, alarm when the farmer closes in, and the win/lose jingles.
// The context is created lazily on the first player gesture (browsers
// require one) and stays silent in screenshot mode.
let audioContext = null;
let muted = false;

function ensureContext() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(value) {
  muted = value;
}

function tone(freq, seconds, type, volume, slideTo) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

function noiseBurst(seconds, volume, filterFreq) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
}

/** The turkey's signature gobble: three quick descending clucks. */
export function playGobble() {
  tone(340, 0.09, 'square', 0.12, 260);
  setTimeout(() => tone(300, 0.09, 'square', 0.12, 220), 90);
  setTimeout(() => tone(260, 0.14, 'square', 0.14, 170), 180);
}

export function playJump() {
  tone(280, 0.16, 'sine', 0.14, 560);
}

export function playDash() {
  noiseBurst(0.18, 0.1, 2400);
  tone(500, 0.14, 'triangle', 0.08, 900);
}

export function playCornPickup(golden) {
  tone(golden ? 880 : 660, 0.1, 'sine', 0.14, golden ? 1320 : 990);
  if (golden) setTimeout(() => tone(1320, 0.16, 'sine', 0.12, 1760), 80);
}

export function playStumble() {
  noiseBurst(0.22, 0.18, 900);
  tone(180, 0.25, 'sawtooth', 0.12, 90);
}

export function playKnifeWhoosh() {
  noiseBurst(0.16, 0.12, 3200);
}

export function playOvenRoar() {
  noiseBurst(0.5, 0.16, 500);
  tone(90, 0.5, 'sawtooth', 0.08, 60);
}

export function playAlarm() {
  tone(520, 0.12, 'square', 0.1, 520);
  setTimeout(() => tone(520, 0.12, 'square', 0.1, 520), 160);
}

export function playHide() {
  noiseBurst(0.25, 0.08, 1200);
  tone(440, 0.2, 'sine', 0.06, 330);
}

export function playEscaped() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.28, 'triangle', 0.14), i * 130));
}

export function playCaught() {
  const notes = [392, 330, 262, 196];
  notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.3, 'sawtooth', 0.1), i * 150));
}
