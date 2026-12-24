// The wind-cart: a sail-rigged three-wheeler June built for the Warden. Faster on the
// King's Road, boost drains stamina, sail bellies with speed and wheels kick up dust.

export function drawWindCart(ctx, x, y, cart, state, occupied) {
  const speed = Math.hypot(cart.vx, cart.vy);
  const lean = Math.max(-0.14, Math.min(0.14, cart.vx * 0.00022));
  ctx.fillStyle = 'rgba(18,38,44,0.30)';
  ctx.beginPath(); ctx.ellipse(x, y + 6, 52, 15, 0, 0, 6.29); ctx.fill();
  // Dust puffs at speed.
  if (speed > 160) {
    for (let i = 0; i < 5; i++) {
      const t = (state.time * 2.4 + i * 0.21) % 1;
      ctx.fillStyle = `rgba(232,220,192,${0.4 * (1 - t)})`;
      ctx.beginPath();
      ctx.arc(x - cart.facing * (34 + t * 66), y - 2 - t * 16, 5 + t * 13, 0, 6.29);
      ctx.fill();
    }
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(cart.facing * 1.18, 1.18); ctx.rotate(lean * cart.facing);
  // Hull: warm timber with teal trim and a brass prow.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.moveTo(-46, -12); ctx.quadraticCurveTo(-50, -30, -30, -34);
  ctx.lineTo(34, -34); ctx.quadraticCurveTo(56, -30, 58, -14);
  ctx.quadraticCurveTo(30, -2, -8, -2); ctx.quadraticCurveTo(-38, -2, -46, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a9713f'; ctx.fillRect(-44, -34, 96, 7);
  ctx.fillStyle = '#146b66'; ctx.fillRect(-44, -16, 98, 6);
  ctx.fillStyle = '#ffc857';
  ctx.beginPath(); ctx.moveTo(54, -30); ctx.lineTo(70, -22); ctx.lineTo(54, -13); ctx.closePath(); ctx.fill();
  // Cargo: crates, a rolled chart, lantern.
  ctx.fillStyle = '#c98d4e'; ctx.fillRect(-42, -52, 22, 19);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2; ctx.strokeRect(-42, -52, 22, 19);
  ctx.beginPath(); ctx.moveTo(-42, -52); ctx.lineTo(-20, -33); ctx.moveTo(-20, -52); ctx.lineTo(-42, -33); ctx.stroke();
  ctx.fillStyle = '#f6ead2'; ctx.beginPath(); ctx.roundRect(-16, -46, 26, 8, 4); ctx.fill();
  // Mast and sail — the belly grows with speed, pennant snaps in the wind.
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, -32); ctx.lineTo(8, -128); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(8, -40); ctx.lineTo(-52, -34); ctx.stroke();
  const belly = 16 + Math.min(38, speed * 0.07) + Math.sin(state.time * 3.2) * 4;
  const sailGrad = ctx.createLinearGradient(0, -128, 0, -34);
  sailGrad.addColorStop(0, '#fff7e6'); sailGrad.addColorStop(1, '#f0dcb4');
  ctx.fillStyle = sailGrad;
  ctx.beginPath();
  ctx.moveTo(10, -126);
  ctx.quadraticCurveTo(10 - belly, -84, -50, -37);
  ctx.quadraticCurveTo(-16, -48, 10, -44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,70,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  // Sun sigil on the sail.
  ctx.fillStyle = '#ff7a59';
  ctx.beginPath(); ctx.arc(-8 - belly * 0.32, -82, 13, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 3.4;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.29 + state.time * 0.15;
    ctx.beginPath();
    ctx.moveTo(-8 - belly * 0.32 + Math.cos(a) * 17, -82 + Math.sin(a) * 17);
    ctx.lineTo(-8 - belly * 0.32 + Math.cos(a) * 24, -82 + Math.sin(a) * 24);
    ctx.stroke();
  }
  // Pennant.
  ctx.fillStyle = '#ff7a59';
  const flap = Math.sin(state.time * 9) * 4;
  ctx.beginPath(); ctx.moveTo(8, -128); ctx.lineTo(-30, -121 + flap); ctx.lineTo(8, -113); ctx.closePath(); ctx.fill();
  // Wheels with spokes, spinning with travel.
  for (const [wx, r] of [[-32, 15], [38, 17]]) {
    ctx.fillStyle = '#3a2e28'; ctx.beginPath(); ctx.arc(wx, -4, r, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c98d4e'; ctx.beginPath(); ctx.arc(wx, -4, r - 5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = cart.wheelAngle + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(wx, -4);
      ctx.lineTo(wx + Math.cos(a) * (r - 6), -4 + Math.sin(a) * (r - 6)); ctx.stroke();
    }
    ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.arc(wx, -4, 4, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  if (!occupied) {
    ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(18,38,44,0.78)';
    ctx.beginPath(); ctx.roundRect(x - 74, y - 168, 148, 24, 12); ctx.fill();
    ctx.fillStyle = '#ffc857'; ctx.fillText('E — Drive wind-cart', x, y - 151);
  }
}
