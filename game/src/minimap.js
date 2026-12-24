// Maps: the corner minimap and the full chart (M). Both blit the same painted island the
// world renders from, then plot the gold route, landmarks, shards and the Warden — so the
// map can never lie about the world.
import { WORLD, VIEW } from './config.js';
import { LANDMARKS, REGIONS } from './worldgen.js';
import { currentQuest } from './quests.js';

function plotRoute(ctx, state, sx, sy, ox, oy) {
  const quest = currentQuest(state);
  const px = ox + state.player.x * sx, py = oy + state.player.y * sy;
  const tx = ox + quest.target.x * sx, ty = oy + quest.target.y * sy;
  // Route bends through a mid waypoint so it reads as a journey, not a laser.
  const mx = (px + tx) / 2 + (ty - py) * 0.16, my = (py + ty) / 2 - (tx - px) * 0.16;
  ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 3.4; ctx.setLineDash([9, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffc857';
  ctx.beginPath(); ctx.arc(tx, ty, 7 + Math.sin(state.time * 4) * 1.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a4a00'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('★', tx, ty + 4);
  return quest;
}

export function drawMinimap(ctx, state, islandPainting) {
  const w = 252, h = 182, x = VIEW.width - w - 18, y = 18;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#0e4d63';
  ctx.beginPath(); ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
  ctx.drawImage(islandPainting, x, y, w, h);
  const sx = w / WORLD.width, sy = h / WORLD.height;
  plotRoute(ctx, state, sx, sy, x, y);
  for (const lm of LANDMARKS) {
    const known = state.world.discovered.has(lm.id);
    ctx.fillStyle = known ? '#fff7e6' : 'rgba(255,247,230,0.45)';
    ctx.beginPath(); ctx.arc(x + lm.x * sx, y + lm.y * sy, known ? 3.6 : 2.6, 0, 6.29); ctx.fill();
  }
  // Warden arrow.
  const px = x + state.player.x * sx, py = y + state.player.y * sy;
  ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(state.player.vy, state.player.vx || 0.001));
  ctx.fillStyle = '#ff7a59'; ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -5.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5.5); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,247,230,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(x - 5, y - 5, w + 10, h + 10, 16); ctx.stroke();
  ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(18,38,44,0.8)';
  ctx.beginPath(); ctx.roundRect(x, y + h - 24, 128, 20, 9); ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.fillText('ISLE OF AURALIS · M', x + 9, y + h - 10);
}

export function drawFullMap(ctx, state, islandPainting) {
  ctx.fillStyle = 'rgba(10,26,34,0.82)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 838, h = 578, x = 52, y = 62;
  // Parchment frame.
  ctx.fillStyle = '#e9d9b4';
  ctx.beginPath(); ctx.roundRect(x - 16, y - 16, w + 32, h + 32, 20); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 16, y - 16, w + 32, h + 32, 20); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
  ctx.drawImage(islandPainting, x, y, w, h);
  ctx.fillStyle = 'rgba(246,234,210,0.16)'; ctx.fillRect(x, y, w, h);
  const sx = w / WORLD.width, sy = h / WORLD.height;
  plotRoute(ctx, state, sx, sy, x, y);
  // Region names in chart lettering.
  ctx.textAlign = 'center';
  for (const r of REGIONS) {
    ctx.font = '800 19px Georgia, serif';
    ctx.fillStyle = 'rgba(38,49,58,0.78)';
    ctx.fillText(r.name.toUpperCase(), x + r.x * sx, y + r.y * sy);
  }
  for (const lm of LANDMARKS) {
    const known = state.world.discovered.has(lm.id);
    const lx = x + lm.x * sx, ly = y + lm.y * sy;
    ctx.fillStyle = known ? '#c94f3d' : 'rgba(90,90,90,0.6)';
    ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff7e6'; ctx.font = '900 11px system-ui, sans-serif';
    ctx.fillText(known ? lm.icon : '?', lx, ly + 4);
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(246,234,210,0.92)';
    const label = known ? lm.name : 'Undiscovered';
    const tw = ctx.measureText(label).width + 14;
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly + 11, tw, 21, 10); ctx.fill();
    ctx.fillStyle = '#26313a'; ctx.fillText(label, lx, ly + 26);
  }
  // Shards found / remaining.
  state.world.shards.forEach((s) => {
    if (s.taken) return;
    ctx.fillStyle = '#e8a13c';
    const px = x + s.x * sx, py = y + s.y * sy;
    ctx.beginPath(); ctx.moveTo(px, py - 6); ctx.lineTo(px + 4.5, py); ctx.lineTo(px, py + 6); ctx.lineTo(px - 4.5, py); ctx.closePath(); ctx.fill();
  });
  const px = x + state.player.x * sx, py = y + state.player.y * sy;
  ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(px, py, 13 + Math.sin(state.time * 4) * 2.5, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.arc(px, py, 6, 0, 6.29); ctx.fill();
  ctx.restore();
  // Title + legend panel.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6ead2'; ctx.font = '900 34px Georgia, serif';
  ctx.fillText('Chart of Auralis', x - 6, y - 24);
  const lx = x + w + 40, ly = y + 6;
  ctx.fillStyle = 'rgba(246,234,210,0.96)';
  ctx.beginPath(); ctx.roundRect(lx, ly, 306, 356, 16); ctx.fill();
  ctx.fillStyle = '#26313a'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('Legend', lx + 20, ly + 36);
  const rows = [
    ['★', '#e8a13c', 'Quest objective'], ['- -', '#e8a13c', 'Gold route'],
    ['●', '#ff7a59', 'You, the Warden'], ['◆', '#e8a13c', 'Sun shard'],
    ['⚓', '#c94f3d', 'Town / landmark'], ['?', '#888', 'Undiscovered'],
  ];
  ctx.font = '700 16px system-ui, sans-serif';
  rows.forEach(([glyph, colour, text], i) => {
    ctx.fillStyle = colour; ctx.fillText(glyph, lx + 20, ly + 76 + i * 34);
    ctx.fillStyle = '#26313a'; ctx.fillText(text, lx + 58, ly + 76 + i * 34);
  });
  const found = state.world.discovered.size;
  ctx.font = '800 16px system-ui, sans-serif'; ctx.fillStyle = '#146b66';
  ctx.fillText(`Discovered ${found} / ${LANDMARKS.length}`, lx + 20, ly + 76 + 6 * 34 + 8);
  ctx.fillText('landmarks', lx + 20, ly + 76 + 6 * 34 + 34);
  ctx.fillStyle = '#f6ead2'; ctx.font = '800 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('M / Esc — close chart · follow the gold route, or cut cross-country for shards', VIEW.width / 2, VIEW.height - 14);
}
