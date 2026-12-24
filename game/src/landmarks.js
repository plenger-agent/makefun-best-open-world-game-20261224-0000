// Landmarks and props: the tall things that pull you forward — spire, lighthouse, falls,
// ruins, peak shrine, Port Lumen's houses and dock — plus the scattered trees and rocks
// that make each biome feel different underfoot.

function label(ctx, x, y, text, gold = false) {
  ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = gold ? 'rgba(120,72,10,0.85)' : 'rgba(18,38,44,0.72)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 15, w, 26, 13); ctx.fill();
  ctx.fillStyle = gold ? '#ffe9b0' : '#fff7e6';
  ctx.fillText(text, x, y + 3);
}

export function drawProp(ctx, x, y, prop, state) {
  const s = prop.s;
  ctx.save(); ctx.translate(x, y); ctx.scale(prop.flip * s, s);
  ctx.fillStyle = 'rgba(18,38,44,0.22)';
  ctx.beginPath(); ctx.ellipse(4, 2, 20, 6, 0, 0, 6.29); ctx.fill();
  const sway = Math.sin(state.time * 1.4 + x * 0.01) * 2;
  switch (prop.kind) {
    case 'pine': case 'snowpine': {
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-3, -18, 7, 18);
      const greens = prop.kind === 'pine' ? ['#2f6538', '#3f7d45', '#4c9153'] : ['#3d6b74', '#4f8691', '#eef4f7'];
      greens.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(sway * (i + 1) * 0.4, -86 + i * 24);
        ctx.lineTo(-26 + i * 5, -30 + i * 16); ctx.lineTo(26 - i * 5, -30 + i * 16);
        ctx.closePath(); ctx.fill();
      });
      break;
    }
    case 'oak': {
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -26, -8, -40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(14, -30, 20, -44); ctx.stroke();
      for (const [cx, cy, r, c] of [[-16, -52, 24, '#4c9153'], [16, -58, 26, '#5fae5e'], [0, -76, 28, '#79b657'], [0, -56, 22, '#8fce74']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + sway, cy, r, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#ff7a59';
      for (const [fx, fy] of [[-18, -60], [10, -82], [22, -48]]) { ctx.beginPath(); ctx.arc(fx + sway, fy, 3.4, 0, 6.29); ctx.fill(); }
      break;
    }
    case 'palm': {
      ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -34, 20, -58); ctx.stroke();
      ctx.strokeStyle = '#3f9c5e'; ctx.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const a = -0.3 - i * 0.5;
        ctx.beginPath(); ctx.moveTo(20, -58);
        ctx.quadraticCurveTo(20 + Math.cos(a) * 30, -58 + Math.sin(a) * 22 - 12, 20 + Math.cos(a) * 46, -58 + Math.sin(a) * 30 + 8);
        ctx.stroke();
      }
      ctx.fillStyle = '#c98d4e'; ctx.beginPath(); ctx.arc(16, -52, 5, 0, 6.29); ctx.arc(25, -50, 5, 0, 6.29); ctx.fill();
      break;
    }
    case 'cactus': {
      ctx.fillStyle = '#3f8a5e';
      ctx.beginPath(); ctx.roundRect(-7, -56, 15, 56, 8); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-24, -42, 11, 26, 6); ctx.fill();
      ctx.beginPath(); ctx.roundRect(13, -48, 11, 30, 6); ctx.fill();
      ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(0, -58, 6, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.arc(0, -58, 2.6, 0, 6.29); ctx.fill();
      break;
    }
    case 'rock': case 'ice': {
      ctx.fillStyle = prop.kind === 'ice' ? '#bfe0ee' : '#8d9299';
      ctx.beginPath();
      ctx.moveTo(-22, 0); ctx.lineTo(-14, -20); ctx.lineTo(2, -30); ctx.lineTo(20, -16); ctx.lineTo(24, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = prop.kind === 'ice' ? '#e6f4fb' : '#aab0b8';
      ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(2, -30); ctx.lineTo(8, -8); ctx.lineTo(-6, -6); ctx.closePath(); ctx.fill();
      break;
    }
    case 'bones': {
      ctx.strokeStyle = '#f2e8d2'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(-26 + i * 15, 0);
        ctx.quadraticCurveTo(-24 + i * 15, -34, -8 + i * 15, -38); ctx.stroke();
      }
      break;
    }
    case 'shroom': {
      ctx.fillStyle = '#f6ead2'; ctx.fillRect(-4, -16, 8, 16);
      ctx.fillStyle = '#c94f6d'; ctx.beginPath(); ctx.arc(0, -16, 15, Math.PI, 6.29); ctx.fill();
      ctx.fillStyle = '#fff7e6';
      for (const [dx, dy] of [[-7, -24], [4, -29], [9, -20]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, 6.29); ctx.fill(); }
      break;
    }
    case 'flower': {
      const cols = ['#ff8fab', '#ffc857', '#c39bff', '#ff7a59'];
      for (let i = 0; i < 7; i++) {
        const fx = -18 + (i * 37) % 38, fy = -4 - (i * 13) % 12;
        ctx.strokeStyle = '#3f7d45'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = cols[i % 4]; ctx.beginPath(); ctx.arc(fx, fy - 3, 4, 0, 6.29); ctx.fill();
        ctx.fillStyle = '#fff7e6'; ctx.beginPath(); ctx.arc(fx, fy - 3, 1.6, 0, 6.29); ctx.fill();
      }
      break;
    }
    default: { // bush
      for (const [cx, cy, r] of [[-13, -10, 14], [12, -12, 15], [0, -20, 17]]) {
        ctx.fillStyle = '#4c9153'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#ff8fab';
      for (const [fx, fy] of [[-12, -18], [6, -28], [16, -12]]) { ctx.beginPath(); ctx.arc(fx, fy, 3, 0, 6.29); ctx.fill(); }
    }
  }
  ctx.restore();
}

function drawHouse(ctx, x, y, wall, roof, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(18,38,44,0.25)';
  ctx.beginPath(); ctx.ellipse(6, 4, 58, 14, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = wall; ctx.fillRect(-46, -62, 92, 62);
  ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(24, -62, 22, 62);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(-58, -60); ctx.lineTo(0, -104); ctx.lineTo(58, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath(); ctx.moveTo(-58, -60); ctx.lineTo(0, -104); ctx.lineTo(6, -60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.roundRect(-11, -40, 22, 40, 9); ctx.fill();
  ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.arc(6, -20, 2.6, 0, 6.29); ctx.fill();
  for (const wx of [-34, 26]) {
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(wx, -48, 17, 19);
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 2.4; ctx.strokeRect(wx, -48, 17, 19);
    ctx.beginPath(); ctx.moveTo(wx + 8.5, -48); ctx.lineTo(wx + 8.5, -29); ctx.stroke();
  }
  ctx.fillStyle = '#8d9299'; ctx.fillRect(28, -100, 13, 30);
  ctx.restore();
}

export function drawLandmark(ctx, x, y, lm, state, isTarget) {
  ctx.save(); ctx.translate(x, y);
  if (lm.kind === 'town') {
    drawHouse(ctx, -170, -60, '#f6ead2', '#c94f3d', 1.05);
    drawHouse(ctx, 10, -110, '#f2ddba', '#2d7fb5', 1.2);
    drawHouse(ctx, 185, -50, '#f6ead2', '#3f8a5e', 0.95);
    drawHouse(ctx, -80, 90, '#efe0c4', '#e08a3c', 0.9);
    drawHouse(ctx, 130, 105, '#f6ead2', '#7a4a9e', 0.85);
    // Market stalls + bunting + dock posts toward the sea.
    for (const [sx, c] of [[-30, '#ff7a59'], [80, '#1b7f79']]) {
      ctx.fillStyle = '#8a5a33'; ctx.fillRect(sx - 34, 8, 68, 26);
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(sx - 44, 10); ctx.lineTo(sx, -26); ctx.lineTo(sx + 44, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(sx + i * 17, -4 - Math.abs(i) * -3, 4, 0, 6.29); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(90,60,30,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-170, -150); ctx.quadraticCurveTo(0, -105, 185, -140); ctx.stroke();
    const flagCols = ['#ff7a59', '#ffc857', '#1b7f79', '#c39bff', '#ff8fab'];
    for (let i = 0; i < 12; i++) {
      const t = i / 11, fx = -170 + t * 355, fy = -150 + Math.sin(t * Math.PI) * 34 + t * 10;
      ctx.fillStyle = flagCols[i % 5];
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 15, fy + 2); ctx.lineTo(fx + 7, fy + 17); ctx.closePath(); ctx.fill();
    }
  } else if (lm.kind === 'spire') {
    ctx.fillStyle = 'rgba(18,38,44,0.28)';
    ctx.beginPath(); ctx.ellipse(14, 8, 92, 20, 0, 0, 6.29); ctx.fill();
    const grad = ctx.createLinearGradient(-60, 0, 60, 0);
    grad.addColorStop(0, '#cfd8de'); grad.addColorStop(0.5, '#f4ecd8'); grad.addColorStop(1, '#9fb2bc');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(-52, 0); ctx.quadraticCurveTo(-30, -210, -12, -330); ctx.lineTo(14, -330);
    ctx.quadraticCurveTo(34, -200, 54, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,110,90,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-44 + i * 4, -60 - i * 55); ctx.quadraticCurveTo(0, -78 - i * 55, 46 - i * 4, -60 - i * 55); ctx.stroke(); }
    // The hollow sun: a great ring, dark now, rimmed with gold.
    const pulse = 1 + Math.sin(state.time * 2) * 0.03;
    ctx.save(); ctx.translate(0, -392); ctx.scale(pulse, pulse);
    const ringGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 74);
    ringGrad.addColorStop(0, state.won ? '#fff3b0' : '#26313a');
    ringGrad.addColorStop(0.72, state.won ? '#ffc857' : '#3d4a54');
    ringGrad.addColorStop(1, '#ffc857');
    ctx.fillStyle = ringGrad; ctx.beginPath(); ctx.arc(0, 0, 72, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 7;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.29;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78);
      ctx.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.roundRect(-16, -58, 32, 58, 14); ctx.fill();
  } else if (lm.kind === 'falls') {
    ctx.fillStyle = '#7d8a91';
    ctx.beginPath(); ctx.moveTo(-150, 30); ctx.lineTo(-120, -150); ctx.lineTo(130, -150); ctx.lineTo(160, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#95a5ad';
    ctx.beginPath(); ctx.moveTo(-120, -150); ctx.lineTo(-30, -150); ctx.lineTo(-50, 30); ctx.lineTo(-150, 30); ctx.closePath(); ctx.fill();
    const fallGrad = ctx.createLinearGradient(0, -150, 0, 40);
    fallGrad.addColorStop(0, '#bfeaf5'); fallGrad.addColorStop(1, '#3fa8c4');
    ctx.fillStyle = fallGrad;
    ctx.beginPath(); ctx.moveTo(-42, -150); ctx.lineTo(48, -150); ctx.lineTo(62, 36); ctx.lineTo(-56, 36); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const fx = -34 + i * 15, off = (state.time * 190 + i * 47) % 170;
      ctx.beginPath(); ctx.moveTo(fx, -148 + off); ctx.lineTo(fx + 3, -118 + off); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 9; i++) {
      const mx = -62 + i * 16, my = 36 + Math.sin(state.time * 3 + i) * 5;
      ctx.beginPath(); ctx.arc(mx, my, 13 + (i % 3) * 5, 0, 6.29); ctx.fill();
    }
    // Rainbow in the mist.
    ctx.lineWidth = 7;
    ['rgba(255,110,90,0.55)', 'rgba(255,200,87,0.55)', 'rgba(110,210,140,0.5)', 'rgba(90,160,255,0.5)'].forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.beginPath(); ctx.arc(0, 44, 128 - i * 9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    });
  } else if (lm.kind === 'peak') {
    ctx.fillStyle = '#a9bfce';
    ctx.beginPath(); ctx.moveTo(-190, 20); ctx.lineTo(-40, -240); ctx.lineTo(30, -310); ctx.lineTo(190, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef4f7';
    ctx.beginPath(); ctx.moveTo(-40, -240); ctx.lineTo(30, -310); ctx.lineTo(96, -168); ctx.lineTo(48, -196); ctx.lineTo(8, -162); ctx.lineTo(-30, -198); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(-190, 20); ctx.lineTo(-40, -240); ctx.lineTo(-6, -120); ctx.lineTo(-90, 20); ctx.closePath(); ctx.fill();
    // Summit shrine: torii-like gate + dawn bell.
    ctx.fillStyle = '#c94f3d';
    ctx.fillRect(-44, -128, 10, 92); ctx.fillRect(34, -128, 10, 92);
    ctx.beginPath(); ctx.roundRect(-62, -146, 124, 15, 7); ctx.fill();
    ctx.fillRect(-50, -112, 100, 9);
    ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.arc(0, -92, 15, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e08a3c'; ctx.fillRect(-15, -84, 30, 6);
  } else if (lm.kind === 'ruins') {
    ctx.fillStyle = 'rgba(18,38,44,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 10, 150, 26, 0, 0, 6.29); ctx.fill();
    for (const [cx, h, tilt] of [[-120, 120, 0.03], [-62, 168, 0], [0, 92, -0.05], [62, 168, 0], [120, 128, -0.03]]) {
      ctx.save(); ctx.translate(cx, 0); ctx.rotate(tilt);
      const g2 = ctx.createLinearGradient(-18, 0, 18, 0);
      g2.addColorStop(0, '#b8a888'); g2.addColorStop(0.5, '#e3d5b2'); g2.addColorStop(1, '#9a8a68');
      ctx.fillStyle = g2; ctx.fillRect(-17, -h, 34, h);
      ctx.fillRect(-23, -h - 14, 46, 15); ctx.fillRect(-23, -14, 46, 14);
      ctx.strokeStyle = 'rgba(120,100,70,0.6)'; ctx.lineWidth = 2.4;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-17, -h * i / 4); ctx.lineTo(17, -h * i / 4); ctx.stroke(); }
      ctx.restore();
    }
    ctx.fillStyle = '#cbb98f'; ctx.fillRect(-140, -196, 280, 20);
    // The great crown, half-buried, gems catching light.
    ctx.save(); ctx.translate(0, -34); ctx.rotate(-0.06);
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-58, -34); ctx.lineTo(-30, -12); ctx.lineTo(-14, -52);
    ctx.lineTo(0, -16); ctx.lineTo(16, -56); ctx.lineTo(30, -12); ctx.lineTo(58, -36); ctx.lineTo(58, 0); ctx.closePath(); ctx.fill();
    for (const [gx, c] of [[-34, '#c94f6d'], [0, '#2d9db5'], [34, '#7a4a9e']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(gx, -12, 8, 0, 6.29); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(gx - 2.5, -15, 2.6, 0, 6.29); ctx.fill();
    }
    ctx.restore();
  } else if (lm.kind === 'light') {
    ctx.fillStyle = 'rgba(18,38,44,0.28)';
    ctx.beginPath(); ctx.ellipse(10, 6, 56, 14, 0, 0, 6.29); ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f6ead2' : '#c94f3d';
      const wTop = 30 - i * 2.4, wBot = 34 - i * 2.4;
      ctx.beginPath();
      ctx.moveTo(-wBot, -i * 52); ctx.lineTo(wBot, -i * 52);
      ctx.lineTo(wTop, -(i + 1) * 52); ctx.lineTo(-wTop, -(i + 1) * 52);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#26313a'; ctx.fillRect(-24, -292, 48, 34);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, -275, 13, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#26313a';
    ctx.beginPath(); ctx.moveTo(-30, -292); ctx.lineTo(0, -326); ctx.lineTo(30, -292); ctx.closePath(); ctx.fill();
    // Rotating beam.
    const a = state.time * 0.55;
    const beam = ctx.createLinearGradient(0, -275, Math.cos(a) * 340, -275 + Math.sin(a) * 90);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -275);
    ctx.lineTo(Math.cos(a) * 340, -275 + Math.sin(a) * 90 - 34);
    ctx.lineTo(Math.cos(a) * 340, -275 + Math.sin(a) * 90 + 34);
    ctx.closePath(); ctx.fill();
  } else if (lm.kind === 'dunes') {
    ctx.fillStyle = '#e0aa52';
    ctx.beginPath(); ctx.ellipse(-90, 6, 170, 54, 0, Math.PI, 6.29); ctx.fill();
    ctx.fillStyle = '#eebd72';
    ctx.beginPath(); ctx.ellipse(80, 8, 200, 72, 0, Math.PI, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(160,105,40,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-60, -44); ctx.quadraticCurveTo(80, -78, 220, -30); ctx.stroke();
    // Oasis.
    ctx.fillStyle = '#2b93a8'; ctx.beginPath(); ctx.ellipse(30, 26, 86, 24, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(4, 20, 44, 10, 0, 0, 6.29); ctx.fill();
  } else if (lm.kind === 'grove') {
    // The great whisperwood mother-tree.
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -90, -46, -150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(40, -100, 74, -140); ctx.stroke();
    ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-4, -70); ctx.quadraticCurveTo(4, -140, 0, -190); ctx.stroke();
    for (const [cx, cy, r, c] of [[-90, -180, 78, '#2f6538'], [90, -172, 82, '#3f7d45'], [0, -238, 96, '#4c9153'], [-30, -196, 70, '#5fae5e'], [44, -214, 64, '#79b657']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 16; i++) {
      const fx = Math.sin(i * 2.7 + state.time * 0.8) * 110, fy = -150 - (i * 23) % 130 + Math.cos(state.time + i) * 6;
      ctx.globalAlpha = 0.55 + 0.45 * Math.sin(state.time * 3 + i * 2);
      ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, 6.29); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.roundRect(-17, -56, 34, 56, 15); ctx.fill();
    ctx.fillStyle = '#ffc857'; ctx.beginPath(); ctx.arc(9, -28, 3, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  label(ctx, x, y + (lm.kind === 'town' ? 168 : 44), `${lm.icon} ${lm.name}`, isTarget);
  if (isTarget) {
    // Beacon pillar of light so the objective reads from across the island.
    const grad = ctx.createLinearGradient(0, y - 460, 0, y);
    grad.addColorStop(0, 'rgba(255,200,87,0)'); grad.addColorStop(1, 'rgba(255,200,87,0.4)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x - 30, y - 460); ctx.lineTo(x + 30, y - 460); ctx.lineTo(x + 9, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc857'; ctx.font = '900 30px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('▼', x, y - 120 + Math.sin(state.time * 3.4) * 8);
  }
}

export function drawShard(ctx, x, y, state, index) {
  const bob = Math.sin(state.time * 2.6 + index * 1.7) * 7;
  const glow = ctx.createRadialGradient(x, y - 34 + bob, 2, x, y - 34 + bob, 52);
  glow.addColorStop(0, 'rgba(255,205,90,0.75)'); glow.addColorStop(1, 'rgba(255,205,90,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 34 + bob, 52, 0, 6.29); ctx.fill();
  ctx.save(); ctx.translate(x, y - 34 + bob); ctx.rotate(Math.sin(state.time * 1.8 + index) * 0.35);
  ctx.fillStyle = '#ffc857';
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, 0); ctx.lineTo(0, 24); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, 0); ctx.lineTo(0, 24); ctx.lineTo(-13, 0); ctx.closePath(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,200,87,0.5)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, 20 + Math.sin(state.time * 2.6 + index) * 4, 6, 0, 0, 6.29); ctx.fill();
}
