// Tidewarden — game loop and simulation: walking with weight, wind-cart driving,
// stamina, shard pickups, landmark discovery, townsfolk talk, quest chain, day cycle.
import { VIEW, WORLD, SPEEDS, clamp, lerp } from './config.js';
import { buildWorld, LANDMARKS, TOWNSFOLK, biomeAt, isWater } from './worldgen.js';
import { paintIsland, onRoad } from './terrain.js';
import { drawFrame } from './render.js';
import { createInput, moveVector, wantsSprint, consumePress } from './input.js';
import { checkQuestProgress } from './quests.js';
import { daylight, weatherAt } from './weather.js';
import { unlockAudio, sfxShard, sfxQuest, sfxTalk, sfxCart, setWindLevel } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width; canvas.height = VIEW.height;

const islandPainting = paintIsland();

const state = {
  world: buildWorld(),
  player: { x: 700, y: 1960, vx: 0, vy: 0, facing: 1, moving: false },
  cart: { x: 830, y: 1995, vx: 0, vy: 0, facing: 1, wheelAngle: 0 },
  driving: false,
  cam: { x: 0, y: 0 },
  questIndex: 0, hearts: 3, stamina: 1, shardsCollected: 0,
  time: 0, dayT: 0.27, daylight: 1, weather: 'clear',
  mapOpen: false, dialogue: null, toast: null, titleAlpha: 1,
  won: false, celebrate: 0, coldTimer: 0,
  snapCamera() {
    this.cam.x = clamp(this.player.x - VIEW.width / 2, 0, WORLD.width - VIEW.width);
    this.cam.y = clamp(this.player.y - VIEW.height / 2, 0, WORLD.height - VIEW.height);
  },
};
state.snapCamera();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

let titleDismissed = Boolean(shot);
const input = createInput(canvas, {
  onAnyKey() {
    unlockAudio();
    titleDismissed = true;
  },
});

function toast(text, seconds = 4.5) {
  state.toast = { text, until: state.time + seconds };
}

function tryInteract() {
  if (state.dialogue) { state.dialogue = null; return; }
  if (state.driving) {
    state.driving = false;
    state.player.x = state.cart.x - 54 * state.cart.facing;
    state.player.y = state.cart.y + 16;
    sfxCart();
    toast('Stepped down from the wind-cart');
    return;
  }
  const nearPerson = TOWNSFOLK.find((p) => Math.hypot(p.x - state.player.x, p.y - state.player.y) < 96);
  if (nearPerson) {
    state.dialogue = { name: nearPerson.name, line: nearPerson.line };
    sfxTalk();
    return;
  }
  if (Math.hypot(state.cart.x - state.player.x, state.cart.y - state.player.y) < 120) {
    state.driving = true;
    sfxCart();
    toast('Wind-cart: SHIFT boosts the sail — roads are fastest');
  }
}

function stepSimulation(dt) {
  state.time += dt;
  state.dayT = (state.dayT + dt / 240) % 1; // a full day every four minutes
  state.daylight = daylight(state);
  if (titleDismissed && state.titleAlpha > 0) state.titleAlpha = Math.max(0, state.titleAlpha - dt * 1.6);
  if (state.celebrate > 0) state.celebrate -= dt;

  if (consumePress(input, 'm') || (state.mapOpen && consumePress(input, 'escape'))) state.mapOpen = !state.mapOpen;
  if (consumePress(input, 'e') || consumePress(input, ' ')) tryInteract();
  input.pressed.clear();
  if (state.mapOpen || state.dialogue) return;

  const dir = moveVector(input);
  const sprinting = wantsSprint(input) && state.stamina > 0.02 && (dir.x !== 0 || dir.y !== 0);
  if (sprinting) state.stamina = Math.max(0, state.stamina - dt * (state.driving ? 0.16 : 0.24));
  else state.stamina = Math.min(1, state.stamina + dt * 0.14);

  if (state.driving) {
    const roadBonus = onRoad(state.cart.x, state.cart.y) ? 1.22 : 0.78;
    const top = (sprinting ? SPEEDS.cartBoost : SPEEDS.cart) * roadBonus;
    state.cart.vx = lerp(state.cart.vx, dir.x * top, 1 - Math.exp(-dt * 2.6));
    state.cart.vy = lerp(state.cart.vy, dir.y * top, 1 - Math.exp(-dt * 2.6));
    const nx = state.cart.x + state.cart.vx * dt;
    const ny = state.cart.y + state.cart.vy * dt;
    if (!isWater(nx, state.cart.y)) state.cart.x = clamp(nx, 70, WORLD.width - 70);
    if (!isWater(state.cart.x, ny)) state.cart.y = clamp(ny, 70, WORLD.height - 70);
    if (Math.abs(state.cart.vx) > 24) state.cart.facing = Math.sign(state.cart.vx);
    state.cart.wheelAngle += Math.hypot(state.cart.vx, state.cart.vy) * dt / 16 * state.cart.facing;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.vx = state.cart.vx; state.player.vy = state.cart.vy;
    state.player.facing = state.cart.facing;
    state.player.moving = Math.hypot(state.cart.vx, state.cart.vy) > 30;
    setWindLevel(Math.hypot(state.cart.vx, state.cart.vy) / SPEEDS.cartBoost);
  } else {
    const biome = biomeAt(state.player.x, state.player.y);
    const terrainDrag = biome === 'dunes' ? 0.72 : biome === 'frost' ? 0.85 : 1;
    const top = (sprinting ? SPEEDS.sprint : SPEEDS.walk) * terrainDrag;
    // Acceleration with weight: quick to start, a soft glide to stop.
    state.player.vx = lerp(state.player.vx, dir.x * top, 1 - Math.exp(-dt * 9));
    state.player.vy = lerp(state.player.vy, dir.y * top, 1 - Math.exp(-dt * 9));
    const nx = state.player.x + state.player.vx * dt;
    const ny = state.player.y + state.player.vy * dt;
    if (!isWater(nx, state.player.y)) state.player.x = clamp(nx, 60, WORLD.width - 60);
    if (!isWater(state.player.x, ny)) state.player.y = clamp(ny, 60, WORLD.height - 60);
    if (Math.abs(state.player.vx) > 18) state.player.facing = Math.sign(state.player.vx);
    state.player.moving = Math.hypot(state.player.vx, state.player.vy) > 26;
    setWindLevel(sprinting ? 0.35 : 0.08);
    // Frostmere cold: keep moving or lose warmth (a heart, then respawn at the shrine path).
    if (biome === 'frost' && !state.player.moving) {
      state.coldTimer += dt;
      if (state.coldTimer > 14) {
        state.coldTimer = 0;
        state.hearts = Math.max(1, state.hearts - 1);
        toast('❄ The cold bites — sprint to stay warm!');
      }
    } else state.coldTimer = Math.max(0, state.coldTimer - dt * 2);
  }

  // Camera: look ahead in the direction of travel, ease behind.
  const lookX = state.player.x + state.player.vx * 0.42 - VIEW.width / 2;
  const lookY = state.player.y + state.player.vy * 0.42 - VIEW.height / 2;
  state.cam.x = clamp(lerp(state.cam.x, lookX, 1 - Math.exp(-dt * 3.4)), 0, WORLD.width - VIEW.width);
  state.cam.y = clamp(lerp(state.cam.y, lookY, 1 - Math.exp(-dt * 3.4)), 0, WORLD.height - VIEW.height);

  // Shard pickups — nearby shards drift toward the Warden, so a near miss still rewards.
  for (const shard of state.world.shards) {
    const shardDist = Math.hypot(shard.x - state.player.x, shard.y - state.player.y);
    if (!shard.taken && shardDist < 130 && shardDist > 4) {
      shard.x += (state.player.x - shard.x) / shardDist * 150 * dt;
      shard.y += (state.player.y - shard.y) / shardDist * 150 * dt;
    }
    if (!shard.taken && shardDist < 58) {
      shard.taken = true;
      state.shardsCollected += 1;
      state.stamina = 1;
      sfxShard();
      toast(`◆ Sun shard ${state.shardsCollected} / 12 — stamina restored`);
    }
  }
  // Landmark discovery.
  for (const lm of LANDMARKS) {
    if (!state.world.discovered.has(lm.id) && Math.hypot(lm.x - state.player.x, lm.y - state.player.y) < 300) {
      state.world.discovered.add(lm.id);
      toast(`✦ Discovered: ${lm.name} (${state.world.discovered.size} / ${LANDMARKS.length})`);
    }
  }
  const questToast = checkQuestProgress(state);
  if (questToast) {
    toast(questToast, 6);
    sfxQuest();
    if (state.won) state.celebrate = 9;
  }
  // Wildlife ambles around home; birds cross the island.
  for (const animal of state.world.wildlife) {
    animal.angle += (Math.sin(state.time * 0.4 + animal.phase) * 0.6) * dt;
    const flee = Math.hypot(animal.x - state.player.x, animal.y - state.player.y) < 150;
    const speed = flee ? 150 : 34;
    const heading = flee ? Math.atan2(animal.y - state.player.y, animal.x - state.player.x) : animal.angle;
    animal.x += Math.cos(heading) * speed * dt;
    animal.y += Math.sin(heading) * speed * dt;
    animal.facing = Math.cos(heading) >= 0 ? 1 : -1;
    if (Math.hypot(animal.x - animal.homeX, animal.y - animal.homeY) > 420 || isWater(animal.x, animal.y)) {
      animal.angle = Math.atan2(animal.homeY - animal.y, animal.homeX - animal.x);
      animal.x += Math.cos(animal.angle) * 60 * dt;
      animal.y += Math.sin(animal.angle) * 60 * dt;
    }
  }
  for (const bird of state.world.birds) {
    bird.x += bird.speed * dt;
    bird.y += Math.sin(state.time * 0.7 + bird.phase) * 14 * dt;
    if (bird.x > WORLD.width + 60) { bird.x = -60; bird.y = 200 + (bird.phase * 173) % 2000; }
  }
  state.weather = weatherAt(state, biomeAt(state.player.x, state.player.y));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) stepSimulation(dt);
  else { state.daylight = daylight(state); state.weather = weatherAt(state, biomeAt(state.player.x, state.player.y)); }
  drawFrame(ctx, state, islandPainting);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for local playability checks (headless tests drive the real simulation).
window.__tidewarden = { state, stepSimulation, tryInteract };
