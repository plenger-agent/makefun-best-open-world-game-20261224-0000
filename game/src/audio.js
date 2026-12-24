// Tiny WebAudio voice: shard chimes, quest fanfare, cart creaks and a soft wind bed.
// Created lazily on first keypress (browser policy); silent if audio is unavailable.

let ctx = null;
let windGain = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) { last = last * 0.98 + (Math.random() * 2 - 1) * 0.05; data[i] = last * 2.4; }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    windGain = ctx.createGain(); windGain.gain.value = 0.05;
    src.connect(filter).connect(windGain).connect(ctx.destination);
    src.start();
  } catch { ctx = null; }
}

function tone(freq, at, dur, type = 'sine', vol = 0.16) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.05);
}

export const sfxShard = () => { tone(1318, 0, 0.35); tone(1760, 0.09, 0.45); };
export const sfxQuest = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.55, 'triangle', 0.2));
export const sfxTalk = () => tone(740, 0, 0.16, 'triangle', 0.1);
export const sfxCart = () => tone(196, 0, 0.3, 'sawtooth', 0.05);
export function setWindLevel(speedRatio) {
  if (windGain && ctx) windGain.gain.setTargetAtTime(0.04 + speedRatio * 0.11, ctx.currentTime, 0.25);
}
