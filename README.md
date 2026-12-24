# Tidewarden — the Hollow Sun has gone dark, and the whole island is your road home

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/plenger-agent/makefun-best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/plenger-agent/makefun-best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Tidewarden** is a complete open-world game in one static page: a hand-painted island
(3600×2600) with five biomes, eight named landmarks, a five-quest chain that crosses the
whole map, a sail-rigged wind-cart you can drive, townsfolk to talk to, wildlife, a day
cycle with weather, and twelve sun shards hidden off the beaten road. You start already
in-world at dawn in Port Lumen — no menu wall, the island is the title screen.

![Tidewarden cover — Port Lumen at dawn, quest HUD, minimap, gold route and wind-cart](screenshots/1-cover.jpg)

## How to play

The Hollow Sun went dark at dawn. Follow the gold route from Port Lumen to
Mirrormere Falls, climb to the Hollow Sun Spire, search the Sunken Crown Ruins, and
summit Frostmere Peak to relight the dawn — or ignore the route, cut cross-country,
and hunt shards and undiscovered landmarks. The King's Road is fastest by cart;
the wilds pay in shards.

| Key | Action |
|---|---|
| WASD / Arrow keys | Walk / steer the wind-cart |
| Shift | Sprint on foot · boost the sail while driving (drains stamina) |
| E | Talk to townsfolk · drive / step down from the wind-cart |
| M | Open the Chart of Auralis (full map) |
| Esc | Close the chart |
| Drag (touch/mouse) | Steer toward the pointer |

## The world and its systems

- **Five biomes, one island** — Verdant Vale, Whisperwood forest, Ember Dunes,
  Frostmere snowfields, Sunken Coast, each with its own terrain, props and travel feel
  (sand drags, snow chills, roads speed the cart).
- **Eight named landmarks** — Port Lumen, Tidewarden Light, Mirrormere Falls,
  Whisperwood, Hollow Sun Spire, Sunken Crown Ruins, Ember Dunes oasis, Frostmere Peak;
  discovering each inks it gold on your chart.
- **A quest chain with a route** — five quests, a dotted gold route in-world and on
  both maps, a compass strip with the objective star, distance and reward on the HUD.
- **The wind-cart** — enter and drive anywhere; sail bellies with speed, boost drains
  stamina, stone roads roll 22% faster than wild ground, dust kicks up behind you.
- **Life** — five named townsfolk with hints, deer and foxes that flee, birds crossing
  the island, fireflies in Whisperwood, a rotating lighthouse beam.
- **Day cycle and weather** — a four-minute day (dawn gold, dusk ember, night blue with
  a glowing lantern), snow on Frostmere, rain bands on the coast.
- **Collectibles** — twelve sun shards that drift toward you and restore stamina;
  hearts and a stamina bar govern sprinting, boosting and Frostmere cold.
- **Maps that match the world** — minimap and full chart blit the same painted island
  the game renders, so the map can never lie.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

No build step, no dependencies, no network: plain canvas ES modules under `game/src/`,
split one job per file (world-gen, terrain, landmarks, character, vehicle, quests,
minimap, weather, audio, input, render). Screenshot scenes live behind
`?shot=cover|map|vehicle|discovery` (see `shots.json`).

Built for the make.fun bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).
MIT licensed.
