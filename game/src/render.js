// Rendering: camera-framed world (painted island, props and actors y-sorted for depth,
// gold route, beacon), then the HUD — quest card, hearts/stamina/shards, compass strip,
// minimap, controls bar, dialogue and toasts. The cover frame shows all of it at once.
import { VIEW, WORLD, clamp } from './config.js';
import { LANDMARKS, TOWNSFOLK } from './worldgen.js';
import { drawProp, drawLandmark, drawShard } from './landmarks.js';
import { drawWarden, drawTownsperson, drawWildlife } from './character.js';
import { drawWindCart } from './vehicle.js';
import { drawMinimap, drawFullMap } from './minimap.js';
import { currentQuest } from './quests.js';
import { skyTint, clockLabel, drawWeather } from './weather.js';

function panel(ctx, x, y, w, h, fill = 'rgba(18,38,44,0.78)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.32)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(246,234,210,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

function drawRouteInWorld(ctx, state, cam) {
  const quest = currentQuest(state);
  const px = state.player.x, py = state.player.y;
  const tx = quest.target.x, ty = quest.target.y;
  const mx = (px + tx) / 2 + (ty - py) * 0.16, my = (py + ty) / 2 - (tx - px) * 0.16;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [width, colour, dash] of [[9, 'rgba(122,74,0,0.45)', [2, 30]], [5.5, '#ffc857', [2, 30]]]) {
    ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.setLineDash(dash);
    ctx.lineDashOffset = -state.time * 46;
    ctx.beginPath();
    ctx.moveTo(px - cam.x, py - cam.y);
    ctx.quadraticCurveTo(mx - cam.x, my - cam.y, tx - cam.x, ty - cam.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawBirds(ctx, state, cam) {
  ctx.strokeStyle = 'rgba(38,49,58,0.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (const bird of state.world.birds) {
    const x = bird.x - cam.x, y = bird.y - cam.y;
    if (x < -40 || y < -40 || x > VIEW.width + 40 || y > VIEW.height + 40) continue;
    const flap = Math.sin(state.time * 9 + bird.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 11, y - flap); ctx.quadraticCurveTo(x - 4, y + 2, x, y);
    ctx.quadraticCurveTo(x + 4, y + 2, x + 11, y - flap);
    ctx.stroke();
  }
}

export function drawScene(ctx, state, islandPainting) {
  const cam = state.cam;
  ctx.fillStyle = '#0e4d63'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Island painting is half-resolution; blit the visible slice scaled back up.
  ctx.drawImage(islandPainting, cam.x / 2, cam.y / 2, VIEW.width / 2, VIEW.height / 2, 0, 0, VIEW.width, VIEW.height);
  drawRouteInWorld(ctx, state, cam);

  // Y-sorted draw list: props, landmarks, people, wildlife, shards, cart, warden.
  const items = [];
  const inView = (x, y, pad = 260) => x > cam.x - pad && x < cam.x + VIEW.width + pad && y > cam.y - pad && y < cam.y + VIEW.height + pad;
  for (const prop of state.world.props) if (inView(prop.x, prop.y, 120)) items.push({ y: prop.y, draw: () => drawProp(ctx, prop.x - cam.x, prop.y - cam.y, prop, state) });
  const quest = currentQuest(state);
  for (const lm of LANDMARKS) if (inView(lm.x, lm.y, 560)) items.push({ y: lm.y + 30, draw: () => drawLandmark(ctx, lm.x - cam.x, lm.y - cam.y, lm, state, lm.id === quest.target.id && !state.won) });
  state.world.shards.forEach((shard, i) => {
    if (!shard.taken && inView(shard.x, shard.y, 120)) items.push({ y: shard.y, draw: () => drawShard(ctx, shard.x - cam.x, shard.y - cam.y, state, i) });
  });
  for (const person of TOWNSFOLK) if (inView(person.x, person.y, 140)) items.push({ y: person.y, draw: () => drawTownsperson(ctx, person.x - cam.x, person.y - cam.y, person, state) });
  for (const animal of state.world.wildlife) if (inView(animal.x, animal.y, 120)) items.push({ y: animal.y, draw: () => drawWildlife(ctx, animal.x - cam.x, animal.y - cam.y, animal, state) });
  const cart = state.cart;
  items.push({ y: cart.y + 6, draw: () => drawWindCart(ctx, cart.x - cam.x, cart.y - cam.y, cart, state, state.driving) });
  if (!state.driving) {
    items.push({ y: state.player.y + 8, draw: () => drawWarden(ctx, state.player.x - cam.x, state.player.y - cam.y, state) });
  } else {
    // Warden seated at the cart's helm, scarf streaming in the sail-wind.
    items.push({ y: cart.y + 8, draw: () => {
      const seated = { ...state, player: { ...state.player, moving: Math.hypot(cart.vx, cart.vy) > 30 } };
      drawWarden(ctx, cart.x - cam.x + 26 * cart.facing, cart.y - cam.y - 24, seated);
    } });
  }
  items.sort((a, b) => a.y - b.y).forEach((item) => item.draw());
  drawBirds(ctx, state, cam);

  // Day tint + weather + vignette.
  ctx.fillStyle = skyTint(state); ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWeather(ctx, VIEW, state, state.weather);
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(8,24,32,0.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawQuestCard(ctx, state) {
  const quest = currentQuest(state);
  const dist = Math.round(Math.hypot(state.player.x - quest.target.x, state.player.y - quest.target.y) / 10);
  panel(ctx, 18, 18, 392, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffc857'; ctx.font = '900 13px system-ui, sans-serif';
  ctx.fillText(state.won ? '☀ DAWN RESTORED' : `QUEST ${Math.min(state.questIndex + 1, 5)} / 5 · ${quest.title.toUpperCase()}`, 38, 46);
  ctx.fillStyle = '#fff7e6'; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(state.won ? 'Explore Auralis freely, Warden' : quest.task, 38, 76, 356);
  ctx.fillStyle = '#cfe3da'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(state.won ? 'Every landmark, shard and road is yours' : `★ ${quest.target.name} · ${dist} m · reward: ${quest.reward}`, 38, 102);
  // Hearts, stamina, shards, clock row under the card.
  panel(ctx, 18, 146, 392, 46);
  ctx.font = '19px system-ui, sans-serif';
  let hearts = '';
  for (let i = 0; i < 5; i++) hearts += i < state.hearts ? '♥' : '♡';
  ctx.fillStyle = '#ff7a7a'; ctx.fillText(hearts, 36, 177);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(152, 160, 118, 13, 7); ctx.fill();
  ctx.fillStyle = state.stamina > 0.25 ? '#7ed491' : '#ffb35c';
  ctx.beginPath(); ctx.roundRect(152, 160, 118 * clamp(state.stamina, 0, 1), 13, 7); ctx.fill();
  ctx.fillStyle = '#f6ead2'; ctx.font = '800 13px system-ui, sans-serif';
  ctx.fillText('stamina', 152, 188);
  ctx.fillText(clockLabel(state), 36, 188);
  ctx.fillStyle = '#ffc857'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(`◆ ${state.shardsCollected} / 12`, 298, 179);
}

function drawCompass(ctx, state) {
  const w = 430, x = (VIEW.width - w) / 2, y = 16;
  panel(ctx, x, y, w, 40, 'rgba(18,38,44,0.62)');
  const heading = Math.atan2(state.player.vy, state.player.vx || 0.001);
  ctx.textAlign = 'center'; ctx.font = '900 15px system-ui, sans-serif';
  for (const [label, angle] of [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]]) {
    let rel = angle - heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    ctx.fillStyle = label === 'N' ? '#ff7a59' : '#f6ead2';
    ctx.fillText(label, x + w / 2 + rel / 1.25 * (w / 2 - 26), y + 27);
  }
  const quest = currentQuest(state);
  let rel = Math.atan2(quest.target.y - state.player.y, quest.target.x - state.player.x) - heading;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  ctx.fillStyle = '#ffc857'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('★', x + w / 2 + clamp(rel / 1.25, -1, 1) * (w / 2 - 26), y + 28);
  ctx.fillStyle = '#fff7e6';
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 34); ctx.lineTo(x + w / 2 - 6, y + 44); ctx.lineTo(x + w / 2 + 6, y + 44); ctx.closePath(); ctx.fill();
}

function drawControlsBar(ctx, state) {
  const text = state.driving
    ? 'WASD / Arrows — steer cart    SHIFT — boost sail    E — step down    M — chart    Follow the gold route ★'
    : 'WASD / Arrows — walk    SHIFT — sprint    E — talk / drive cart    M — chart    Follow the gold route ★';
  ctx.font = '800 16px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, (VIEW.width - w) / 2, VIEW.height - 52, w, 38, 'rgba(18,38,44,0.72)');
  ctx.fillStyle = '#f6ead2'; ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, VIEW.height - 27);
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const w = 860, x = (VIEW.width - w) / 2, y = VIEW.height - 196;
  panel(ctx, x, y, w, 128, 'rgba(246,234,210,0.97)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c94f3d'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(state.dialogue.name, x + 30, y + 40);
  ctx.fillStyle = '#26313a'; ctx.font = '600 20px Georgia, serif';
  wrapText(ctx, `“${state.dialogue.line}”`, x + 30, y + 74, w - 60, 27);
  ctx.fillStyle = '#8a6a42'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('E / Space — continue', x + w - 26, y + 112);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, yy); line = word; yy += lineHeight; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawToast(ctx, state) {
  if (!state.toast || state.time > state.toast.until) return;
  ctx.font = '900 21px system-ui, sans-serif';
  const w = Math.min(980, ctx.measureText(state.toast.text).width + 56);
  const y = 208;
  panel(ctx, (VIEW.width - w) / 2, y, w, 52, 'rgba(122,74,0,0.88)');
  ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
  ctx.fillText(state.toast.text, VIEW.width / 2, y + 34, w - 36);
}

function drawTitle(ctx, state) {
  if (state.titleAlpha <= 0) return;
  ctx.save(); ctx.globalAlpha = state.titleAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,26,34,0.55)';
  ctx.beginPath(); ctx.roundRect(345, 66, 590, 168, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,87,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(345, 66, 590, 168, 22); ctx.stroke();
  ctx.fillStyle = '#ffc857'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('☀  THE HOLLOW SUN HAS GONE DARK  ☀', 640, 102);
  ctx.fillStyle = '#fff7e6'; ctx.font = '900 62px Georgia, serif';
  ctx.fillText('TIDEWARDEN', 640, 164);
  ctx.fillStyle = '#cfe3da'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText('An open-world crossing of the Isle of Auralis', 640, 194);
  ctx.fillStyle = '#ffc857'; ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('Press any key — walk, drive the wind-cart, relight the dawn', 640, 220);
  ctx.restore();
}

export function drawFrame(ctx, state, islandPainting) {
  drawScene(ctx, state, islandPainting);
  drawQuestCard(ctx, state);
  drawCompass(ctx, state);
  drawMinimap(ctx, state, islandPainting);
  drawControlsBar(ctx, state);
  drawToast(ctx, state);
  drawDialogue(ctx, state);
  drawTitle(ctx, state);
  if (state.mapOpen) drawFullMap(ctx, state, islandPainting);
  if (state.won && state.celebrate > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,200,87,0.92)'; ctx.font = '900 44px Georgia, serif';
    ctx.fillText('☀ DAWN RESTORED ☀', 640, 150);
  }
}

export { WORLD };
