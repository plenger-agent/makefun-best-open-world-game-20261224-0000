// Input: keyboard (WASD/arrows, Shift sprint/boost, E interact, M map, Space talk/confirm)
// plus pointer-drag steering for touch. One small state object the loop polls each frame.

export function createInput(canvas, hooks) {
  const keys = new Set();
  const input = { keys, pointer: null, pressed: new Set() };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) input.pressed.add(k);
    keys.add(k);
    hooks.onAnyKey?.();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.pointer = { x: (e.clientX - r.left) / r.width * canvas.width, y: (e.clientY - r.top) / r.height * canvas.height };
    hooks.onAnyKey?.();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!input.pointer) return;
    const r = canvas.getBoundingClientRect();
    input.pointer = { x: (e.clientX - r.left) / r.width * canvas.width, y: (e.clientY - r.top) / r.height * canvas.height };
  });
  window.addEventListener('pointerup', () => { input.pointer = null; });
  return input;
}

/** Desired move direction from keys (or pointer drag relative to screen centre). */
export function moveVector(input) {
  let x = 0, y = 0;
  const k = input.keys;
  if (k.has('a') || k.has('arrowleft')) x -= 1;
  if (k.has('d') || k.has('arrowright')) x += 1;
  if (k.has('w') || k.has('arrowup')) y -= 1;
  if (k.has('s') || k.has('arrowdown')) y += 1;
  if (x === 0 && y === 0 && input.pointer) {
    const dx = input.pointer.x - 640, dy = input.pointer.y - 360;
    if (Math.hypot(dx, dy) > 46) { const m = Math.hypot(dx, dy); return { x: dx / m, y: dy / m }; }
  }
  const m = Math.hypot(x, y) || 1;
  return { x: x / m, y: y / m };
}

export const wantsSprint = (input) => input.keys.has('shift');
export function consumePress(input, key) {
  if (!input.pressed.has(key)) return false;
  input.pressed.delete(key);
  return true;
}
