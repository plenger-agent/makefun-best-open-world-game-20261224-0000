// Tidewarden — shared constants: world size, palette, speeds, and the seeded random source
// every other module draws from, so the same seed always grows the same island.

export const VIEW = { width: 1280, height: 720 };
export const WORLD = { width: 3600, height: 2600 };
export const SEED = 20261224;

export const PALETTE = {
  ink: '#17252b', parchment: '#f6ead2', gold: '#ffc857', coral: '#ff7a59',
  teal: '#1b7f79', cream: '#fff7e6', shadow: 'rgba(18,38,44,0.28)',
};

export const SPEEDS = { walk: 215, sprint: 330, cart: 430, cartBoost: 610 };

/** Deterministic mulberry32 stream; world-gen and wildlife share one seed family. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth value-noise from a hashed lattice — hills, shore wobble and meadow patchiness. */
export function valueNoise(x, y, scale = 1) {
  const xi = Math.floor(x * scale), yi = Math.floor(y * scale);
  const xf = x * scale - xi, yf = y * scale - yi;
  const smooth = (t) => t * t * (3 - 2 * t);
  const hash = (i, j) => {
    let h = Math.sin(i * 127.1 + j * 311.7 + SEED * 0.001) * 43758.5453;
    return h - Math.floor(h);
  };
  const top = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * smooth(xf);
  const bottom = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * smooth(xf);
  return top + (bottom - top) * smooth(yf);
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const distance = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
