// Screenshot staging behind ?shot=cover|map|vehicle|discovery. Each scene puts the real
// game state where a player would genuinely be — same world, same HUD, frozen clock —
// so the contact sheet shows the game as played, not a mock-up.

export function stageShot(name, state) {
  state.titleAlpha = 0;
  state.toast = null;
  state.dialogue = null;
  state.mapOpen = false;
  if (name === 'cover') {
    // Hero vista: dawn in Port Lumen, cart beside the Warden, route to the falls,
    // town, bunting, sea and minimap all in one frame.
    state.player.x = 765; state.player.y = 2115;
    state.player.vx = 120; state.player.vy = -40; state.player.facing = 1; state.player.moving = true;
    state.cart.x = 955; state.cart.y = 2135; state.cart.facing = 1;
    state.questIndex = 1; state.shardsCollected = 3; state.hearts = 4; state.stamina = 0.82;
    state.dayT = 0.27; state.time = 14.2;
    state.world.discovered = new Set(['port', 'lighthouse', 'grove']);
    state.world.shards.forEach((s, i) => { s.taken = i < 3; });
    state.titleAlpha = 0.92; // title card over the living world — cover shows both
  } else if (name === 'map') {
    state.player.x = 1500; state.player.y = 1300;
    state.player.vx = 140; state.player.vy = -60; state.player.facing = 1;
    state.cart.x = 1430; state.cart.y = 1360;
    state.questIndex = 2; state.shardsCollected = 5; state.hearts = 5; state.stamina = 0.9;
    state.dayT = 0.45; state.time = 30;
    state.world.discovered = new Set(['port', 'lighthouse', 'grove', 'falls']);
    state.world.shards.forEach((s, i) => { s.taken = i < 5; });
    state.mapOpen = true;
  } else if (name === 'vehicle') {
    // Full sail on the King's Road through the Crownlands, ruins ahead, dusk light.
    state.driving = true;
    state.cart.x = 1830; state.cart.y = 1555;
    state.cart.vx = 430; state.cart.vy = -70; state.cart.facing = 1; state.cart.wheelAngle = 2.2;
    state.player.x = state.cart.x; state.player.y = state.cart.y;
    state.player.vx = 430; state.player.vy = -70; state.player.facing = 1; state.player.moving = true;
    state.questIndex = 3; state.shardsCollected = 7; state.hearts = 5; state.stamina = 0.64;
    state.dayT = 0.74; state.time = 52.6;
    state.world.discovered = new Set(['port', 'lighthouse', 'grove', 'falls', 'spire']);
    state.world.shards.forEach((s, i) => { s.taken = i < 7; });
  } else if (name === 'discovery') {
    // Discovery moment: a sun shard at Mirrormere Falls, Old Tam's hint, rainbow mist.
    state.player.x = 1245; state.player.y = 1245;
    state.player.vx = 60; state.player.vy = -90; state.player.facing = 1; state.player.moving = false;
    state.cart.x = 1020; state.cart.y = 1300; state.cart.facing = 1;
    state.questIndex = 1; state.shardsCollected = 4; state.hearts = 4; state.stamina = 0.95;
    state.dayT = 0.5; state.time = 22.4;
    state.world.discovered = new Set(['port', 'lighthouse', 'falls']);
    state.world.shards.forEach((s, i) => { s.taken = i < 4; });
    // One shard hovering right at the falls shore for the pickup moment.
    state.world.shards[4].x = 1365; state.world.shards[4].y = 1225; state.world.shards[4].taken = false;
    state.dialogue = { name: 'Old Tam', line: 'Shards hum near the falls, they do. Twelve of them, scattered like dropped coins.' };
    state.toast = { text: '✦ Discovered: Mirrormere Falls  ·  ◆ Sun shard 4 / 12', until: 9999 };
  }
  state.snapCamera();
  // Frame each scene like a photograph: subject low, landmark pulling the eye forward.
  if (name === 'cover') { state.cam.x = 150; state.cam.y = 1490; }
  if (name === 'vehicle') { state.cam.x = 1500; state.cam.y = 1150; }
  if (name === 'discovery') { state.cam.x = 610; state.cam.y = 770; }
}
