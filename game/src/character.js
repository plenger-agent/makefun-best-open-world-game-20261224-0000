// Characters: the Tidewarden (teal cloak, gold scarf, lantern staff), townsfolk in their
// own colours, and wandering deer/foxes. All drawn from shapes — walk cycles swing arms
// and legs, cloaks billow, and every figure casts a soft ground shadow.

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(18,38,44,0.30)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.34, 0, 0, 6.29); ctx.fill();
}

export function drawWarden(ctx, x, y, state) {
  const p = state.player;
  const walk = p.moving ? Math.sin(state.time * 11) : 0;
  const bob = p.moving ? Math.abs(Math.sin(state.time * 11)) * 3 : Math.sin(state.time * 2) * 1.2;
  shadow(ctx, x, y + 4, 20);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(p.facing, 1);
  // Cloak, billowing behind with speed.
  const billow = 8 + Math.abs(p.vx) * 0.03;
  ctx.fillStyle = '#146b66';
  ctx.beginPath();
  ctx.moveTo(-4, -38); ctx.quadraticCurveTo(-26 - billow, -18, -20 - billow, 2);
  ctx.quadraticCurveTo(-8, -4, 2, 0); ctx.lineTo(6, -34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1b857d';
  ctx.beginPath(); ctx.moveTo(-2, -40); ctx.quadraticCurveTo(-16, -20, -12, -2); ctx.lineTo(4, -4); ctx.lineTo(6, -36); ctx.closePath(); ctx.fill();
  // Legs and boots.
  ctx.strokeStyle = '#3a2e28'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(walk * 11, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-walk * 11, 0); ctx.stroke();
  // Tunic, belt, gold scarf.
  ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.roundRect(-9, -40, 19, 28, 7); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(-9, -19, 19, 5);
  ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.roundRect(-8, -46, 17, 8, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7, -40); ctx.quadraticCurveTo(-20 - billow, -32, -16 - billow, -22); ctx.lineTo(-6, -28); ctx.closePath(); ctx.fill();
  // Arm + lantern staff (the lantern glows harder at night).
  ctx.strokeStyle = '#d9a06b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(15, -24 + walk * 4); ctx.stroke();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(17, -52); ctx.lineTo(15, 0); ctx.stroke();
  const glow = 0.35 + (1 - state.daylight) * 0.65;
  const grad = ctx.createRadialGradient(19, -50, 2, 19, -50, 44);
  grad.addColorStop(0, `rgba(255,205,90,${0.85 * glow})`); grad.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(19, -50, 44, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffdf8a'; ctx.beginPath(); ctx.roundRect(14, -56, 10, 13, 3); ctx.fill();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 2; ctx.strokeRect(14, -56, 10, 13);
  // Head, hair, determined brow.
  ctx.fillStyle = '#eebd8f'; ctx.beginPath(); ctx.arc(1, -52, 10.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4a2f22';
  ctx.beginPath(); ctx.arc(-1, -57, 10, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-8, -48, 4.5, 8, 0.3, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#26313a'; ctx.beginPath(); ctx.arc(6, -51, 1.7, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawTownsperson(ctx, x, y, person, state) {
  const bob = Math.sin(state.time * 2 + x) * 1.4;
  shadow(ctx, x, y + 3, 16);
  ctx.save(); ctx.translate(x, y - bob);
  ctx.fillStyle = person.colour;
  ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(-12, -30, 0, -36); ctx.quadraticCurveTo(12, -30, 11, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-11, -14, 22, 4);
  ctx.fillStyle = '#eebd8f'; ctx.beginPath(); ctx.arc(0, -44, 9.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#5a4030'; ctx.beginPath(); ctx.arc(0, -49, 9.5, Math.PI, 6.29); ctx.fill();
  ctx.fillStyle = '#26313a';
  ctx.beginPath(); ctx.arc(-3.4, -43, 1.4, 0, 6.29); ctx.arc(3.4, -43, 1.4, 0, 6.29); ctx.fill();
  ctx.restore();
  // Name plate + talk marker.
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(18,38,44,0.72)';
  const w = ctx.measureText(person.name).width + 16;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 78, w, 20, 10); ctx.fill();
  ctx.fillStyle = '#fff7e6'; ctx.fillText(person.name, x, y - 64);
  ctx.fillStyle = '#ffc857'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('!', x, y - 84 + Math.sin(state.time * 4) * 2.5);
}

export function drawWildlife(ctx, x, y, animal, state) {
  const hop = Math.abs(Math.sin(state.time * 6 + animal.phase)) * 3;
  shadow(ctx, x, y + 2, animal.kind === 'deer' ? 18 : 13);
  ctx.save(); ctx.translate(x, y - hop); ctx.scale(animal.facing || 1, 1);
  if (animal.kind === 'deer') {
    ctx.fillStyle = '#b07a45';
    ctx.beginPath(); ctx.ellipse(0, -16, 19, 11, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff3dd';
    for (const [sx, sy] of [[-8, -20], [2, -14], [9, -21]]) { ctx.beginPath(); ctx.arc(sx, sy, 2.4, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = '#9a683a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14, -20); ctx.lineTo(24, -34); ctx.stroke();
    ctx.fillStyle = '#b07a45'; ctx.beginPath(); ctx.ellipse(28, -37, 8, 6, 0.4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(24, -42); ctx.lineTo(18, -56); ctx.moveTo(21, -49); ctx.lineTo(14, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(29, -43); ctx.lineTo(27, -58); ctx.moveTo(28, -51); ctx.lineTo(34, -55); ctx.stroke();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4.5;
    for (const lx of [-13, -6, 8, 14]) { ctx.beginPath(); ctx.moveTo(lx, -9); ctx.lineTo(lx + Math.sin(state.time * 6 + lx) * 3, 1); ctx.stroke(); }
  } else {
    ctx.fillStyle = '#d96f32';
    ctx.beginPath(); ctx.ellipse(0, -11, 15, 8.5, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-19, -14, 11, 5.5, -0.5, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff3dd'; ctx.beginPath(); ctx.ellipse(-27, -18, 5, 3.4, -0.5, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#d96f32'; ctx.beginPath(); ctx.ellipse(17, -18, 7.5, 6, 0.3, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -23); ctx.lineTo(14, -32); ctx.lineTo(18, -24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a34d20'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const lx of [-9, 8]) { ctx.beginPath(); ctx.moveTo(lx, -6); ctx.lineTo(lx, 1); ctx.stroke(); }
  }
  ctx.restore();
}
