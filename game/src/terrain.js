// Terrain painting: the island is pre-rendered once to an offscreen canvas (biome washes,
// shoreline foam, the King's Road, a lake at the falls) so each frame is one blit plus actors.
// The minimap reuses the same painting, so the map always matches the world underfoot.
import { WORLD, valueNoise } from './config.js';
import { biomeAt, elevationAt, ROAD, ROAD_SPUR } from './worldgen.js';

const BIOME_COLOURS = {
  sea: ['#14606e', '#1b7f8c'], beach: ['#eed9a4', '#e3c98c'], vale: ['#79b657', '#5f9c46'],
  forest: ['#3f7d45', '#2f6538'], coast: ['#8fbf6a', '#74a854'], dunes: ['#e8b96a', '#d99f45'],
  frost: ['#eef4f7', '#cfdee8'],
};
const CELL = 40;

export function paintIsland() {
  const c = document.createElement('canvas');
  c.width = WORLD.width / 2; c.height = WORLD.height / 2;
  const g = c.getContext('2d');
  g.scale(0.5, 0.5);
  // Deep sea first, with soft swell bands.
  const sea = g.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  sea.addColorStop(0, '#0e4d63'); sea.addColorStop(0.55, '#146b7d'); sea.addColorStop(1, '#0d5a74');
  g.fillStyle = sea; g.fillRect(0, 0, WORLD.width, WORLD.height);
  g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 7;
  for (let i = 0; i < 46; i++) {
    g.beginPath();
    const y = 60 + i * 58;
    for (let x = 0; x <= WORLD.width; x += 90) g.lineTo(x, y + Math.sin(x * 0.004 + i) * 22);
    g.stroke();
  }
  // Land cells, shaded by elevation and noise so hills read at a distance.
  for (let y = 0; y < WORLD.height; y += CELL) {
    for (let x = 0; x < WORLD.width; x += CELL) {
      const biome = biomeAt(x + CELL / 2, y + CELL / 2);
      if (biome === 'sea') continue;
      const [hi, lo] = BIOME_COLOURS[biome];
      const n = valueNoise(x, y, 0.004) * 0.6 + valueNoise(x, y, 0.02) * 0.4;
      g.fillStyle = n > 0.52 ? hi : lo;
      g.beginPath();
      g.roundRect(x - 6, y - 6, CELL + 14, CELL + 14, 18);
      g.fill();
      if (biome === 'beach' && valueNoise(x, y, 0.03) > 0.62) { // sparse foam flecks on the sand
        g.fillStyle = 'rgba(255,252,240,0.55)';
        g.beginPath(); g.ellipse(x + 20, y + 20, 15, 5, 0.4, 0, 6.29); g.fill();
      }
    }
  }
  // Mirrormere lake + river to the sea.
  g.fillStyle = '#2b93a8';
  g.beginPath(); g.ellipse(1180, 1080, 210, 130, -0.3, 0, 6.29); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.ellipse(1120, 1040, 120, 52, -0.3, 0, 6.29); g.fill();
  g.strokeStyle = '#2b93a8'; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(1060, 1180); g.quadraticCurveTo(820, 1560, 560, 2120); g.stroke();
  // The King's Road and its spur to the spire — pale stone with a darker worn edge.
  for (const path of [ROAD, ROAD_SPUR]) {
    for (const [width, colour] of [[46, 'rgba(120,90,55,0.55)'], [34, '#d9c49a'], [5, 'rgba(150,118,74,0.8)']]) {
      g.strokeStyle = colour; g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath();
      path.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
      if (width === 5) g.setLineDash([26, 30]); else g.setLineDash([]);
      g.stroke();
    }
  }
  g.setLineDash([]);
  return c;
}

/** True when (x,y) is near a road segment — the cart rolls faster on stone. */
export function onRoad(x, y) {
  for (const path of [ROAD, ROAD_SPUR]) {
    for (let i = 0; i < path.length - 1; i++) {
      const [ax, ay] = path[i], [bx, by] = path[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < 34) return true;
    }
  }
  return false;
}

export { elevationAt };
