// World generation for the Isle of Auralis: five biomes on one island, named landmarks,
// a road that rewards route choice, townsfolk, wildlife, sun shards and discovery shrines.
// Everything is placed from the fixed seed — no assets, no network, same island every load.
import { WORLD, seededRandom, valueNoise, clamp, distance } from './config.js';

export const LANDMARKS = [
  { id: 'port',    name: 'Port Lumen',        x: 620,  y: 1980, kind: 'town',   icon: '⚓' },
  { id: 'spire',   name: 'Hollow Sun Spire',  x: 1960, y: 620,  kind: 'spire',  icon: '☀' },
  { id: 'falls',   name: 'Mirrormere Falls',  x: 1180, y: 980,  kind: 'falls',  icon: '≋' },
  { id: 'dunes',   name: 'Ember Dunes',       x: 2920, y: 1980, kind: 'dunes',  icon: '♨' },
  { id: 'frost',   name: 'Frostmere Peak',    x: 3050, y: 520,  kind: 'peak',   icon: '❄' },
  { id: 'grove',   name: 'Whisperwood',       x: 760,  y: 620,  kind: 'grove',  icon: '♣' },
  { id: 'ruins',   name: 'Sunken Crown Ruins',x: 2380, y: 1420, kind: 'ruins',  icon: '♛' },
  { id: 'lighthouse', name: 'Tidewarden Light', x: 330, y: 1420, kind: 'light', icon: '✦' },
];

// The King's Road: a hand-laid route; driving it is fast, cutting cross-country finds shards.
export const ROAD = [
  [620, 1980], [980, 1820], [1420, 1680], [1900, 1520], [2380, 1420],
  [2760, 1180], [2960, 880], [3050, 620],
];
export const ROAD_SPUR = [[1420, 1680], [1280, 1300], [1180, 1020], [1500, 760], [1960, 640]];

export const REGIONS = [
  { name: 'Verdant Vale', x: 900, y: 1500 }, { name: 'Whisperwood', x: 760, y: 520 },
  { name: 'Ember Dunes', x: 2950, y: 2150 }, { name: 'Frostmere', x: 3000, y: 420 },
  { name: 'Sunken Coast', x: 1900, y: 2280 }, { name: 'Crownlands', x: 2200, y: 1150 },
];

/** Elevation 0..1: a big island dome plus noise, peaks pushed up in the north-east. */
export function elevationAt(x, y) {
  const nx = (x - WORLD.width / 2) / (WORLD.width / 2);
  const ny = (y - WORLD.height / 2) / (WORLD.height / 2);
  const dome = 1 - (nx * nx * 0.92 + ny * ny * 1.05);
  const peak = Math.max(0, 1 - distance(x, y, 3050, 520) / 900) * 0.55;
  const spireHill = Math.max(0, 1 - distance(x, y, 1960, 620) / 700) * 0.3;
  return dome * 0.72 + valueNoise(x, y, 0.0016) * 0.34 + peak + spireHill - 0.08;
}

export function isWater(x, y) { return elevationAt(x, y) < 0.10; }

/** Biome name at a point — drives ground colour, props and the map legend. */
export function biomeAt(x, y) {
  const e = elevationAt(x, y);
  if (e < 0.10) return 'sea';
  if (e < 0.16) return 'beach';
  if (distance(x, y, 3050, 520) < 760 || e > 0.78) return 'frost';
  if (x > 2350 && y > 1500) return 'dunes';
  if (distance(x, y, 760, 620) < 720) return 'forest';
  if (y > 2050) return 'coast';
  return 'vale';
}

function scatterProps() {
  const rand = seededRandom(99173);
  const props = [];
  const kindsByBiome = {
    forest: ['pine', 'pine', 'oak', 'rock', 'shroom'],
    vale: ['oak', 'flower', 'flower', 'rock', 'bush'],
    coast: ['palm', 'palm', 'rock', 'bush'],
    dunes: ['cactus', 'rock', 'bones', 'cactus'],
    frost: ['snowpine', 'rock', 'ice', 'snowpine'],
    beach: ['palm', 'rock'],
  };
  for (let i = 0; i < 1050; i++) {
    const x = 120 + rand() * (WORLD.width - 240);
    const y = 120 + rand() * (WORLD.height - 240);
    const biome = biomeAt(x, y);
    if (biome === 'sea') continue;
    if (distance(x, y, 620, 1980) < 300) continue; // keep the town clear
    const kinds = kindsByBiome[biome] || ['oak'];
    props.push({ kind: kinds[Math.floor(rand() * kinds.length)], x, y, s: 0.62 + rand() * 0.48, flip: rand() < 0.5 ? -1 : 1, hue: rand() });
  }
  return props.sort((a, b) => a.y - b.y);
}

function placeShards() {
  const rand = seededRandom(4242);
  const shards = [];
  const anchors = [[980, 1500], [1500, 900], [2200, 900], [2650, 1750], [700, 900], [1700, 2050], [3100, 1300], [1150, 2150], [2050, 420], [3350, 900], [450, 1100], [2550, 2150]];
  for (const [x, y] of anchors) shards.push({ x: x + (rand() - 0.5) * 160, y: y + (rand() - 0.5) * 160, taken: false });
  return shards;
}

export const TOWNSFOLK = [
  { name: 'Mayor Brin', x: 560, y: 1900, colour: '#b5542d', line: 'The Hollow Sun went dark at dawn, Warden. Follow the gold route — the isle is counting on you.' },
  { name: 'Sailmaker June', x: 700, y: 2050, colour: '#2d7fb5', line: 'Your wind-cart drinks the breeze. Hold SHIFT on the road and she fairly flies!' },
  { name: 'Old Tam', x: 1180, y: 1080, colour: '#5b7a3a', line: 'Shards hum near the falls, they do. Twelve of them, scattered like dropped coins.' },
  { name: 'Cartographer Wren', x: 1900, y: 760, colour: '#7a4a9e', line: 'Press M and I will show you my chart. Every landmark you reach, I ink in gold.' },
  { name: 'Frost Hermit', x: 2980, y: 700, colour: '#4a6b8a', line: 'Cold bites up here. Sprint to stay warm, or the mountain keeps you.' },
];

export function buildWorld() {
  const rand = seededRandom(777);
  const wildlife = [];
  for (let i = 0; i < 26; i++) {
    const x = 300 + rand() * 3000, y = 300 + rand() * 2000;
    if (isWater(x, y)) continue;
    wildlife.push({ kind: i % 3 === 0 ? 'fox' : 'deer', x, y, homeX: x, homeY: y, angle: rand() * 6.28, phase: rand() * 9 });
  }
  const birds = Array.from({ length: 18 }, () => ({ x: rand() * WORLD.width, y: rand() * WORLD.height, speed: 40 + rand() * 50, phase: rand() * 9 }));
  return {
    props: scatterProps(), shards: placeShards(), wildlife, birds,
    discovered: new Set(['port']), clampX: (x) => clamp(x, 60, WORLD.width - 60),
  };
}
