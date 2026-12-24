// Day cycle and weather: a 4-minute day tints the whole island, Frostmere snows,
// the coast gets passing rain, and dawn/dusk paint long gold light across the vale.
import { clamp, lerp } from './config.js';

/** Sun position 0..1 through the day (0.25 = morning, 0.5 = noon, 0.78 = dusk). */
export function sunPhase(state) { return state.dayT % 1; }

export function daylight(state) {
  const p = sunPhase(state);
  return clamp(Math.sin((p - 0.18) / 0.72 * Math.PI), 0.12, 1);
}

/** Full-screen tint for the current hour — drawn last, multiply-soft over the scene. */
export function skyTint(state) {
  const p = sunPhase(state);
  const day = daylight(state);
  if (p > 0.70 && p < 0.86) return 'rgba(255,122,60,0.20)';       // dusk ember
  if (p >= 0.86 || p < 0.20) return `rgba(16,24,64,${0.42 * (1 - day)})`; // night blue
  if (p < 0.30) return 'rgba(255,190,90,0.13)';                    // dawn gold
  return 'rgba(255,255,240,0.03)';
}

export function clockLabel(state) {
  const p = sunPhase(state);
  if (p < 0.20) return '🌙 Night';
  if (p < 0.32) return '🌅 Dawn';
  if (p < 0.62) return '☀ Midday';
  if (p < 0.78) return '🌤 Afternoon';
  if (p < 0.88) return '🌇 Dusk';
  return '🌙 Night';
}

/** Weather where the player stands: snow on the peak, rain bands on the coast, clear elsewhere. */
export function weatherAt(state, biome) {
  if (biome === 'frost') return 'snow';
  if (biome === 'coast' && Math.sin(state.time * 0.05) > 0.35) return 'rain';
  return 'clear';
}

export function drawWeather(ctx, view, state, kind) {
  if (kind === 'clear') return;
  const n = kind === 'snow' ? 130 : 170;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const seed = i * 137.5;
    const speed = kind === 'snow' ? 55 : 620;
    const x = ((seed * 7 + state.time * (kind === 'snow' ? 26 : 130)) % (view.width + 80)) - 40;
    const y = ((seed * 13 + state.time * speed) % (view.height + 40)) - 20;
    if (kind === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 6.29); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(180,220,255,0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
  }
  ctx.restore();
}

export { lerp };
