export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, down: false, clicked: false, button: 0 },
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.add(event.code);
    input.pressed.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.code));
  window.addEventListener('blur', () => input.keys.clear());

  canvas.addEventListener('pointermove', (event) => {
    input.mouse.x = event.clientX;
    input.mouse.y = event.clientY;
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.mouse.x = event.clientX;
    input.mouse.y = event.clientY;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.mouse.button = event.button;
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener('pointerup', () => {
    input.mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  input.down = (code) => input.keys.has(code);
  input.wasPressed = (code) => input.pressed.has(code);
  input.endFrame = () => {
    input.pressed.clear();
    input.mouse.clicked = false;
  };
  return input;
}

export function movementVector(input) {
  let x = 0;
  let y = 0;
  if (input.down('KeyA') || input.down('ArrowLeft')) x -= 1;
  if (input.down('KeyD') || input.down('ArrowRight')) x += 1;
  if (input.down('KeyW') || input.down('ArrowUp')) y -= 1;
  if (input.down('KeyS') || input.down('ArrowDown')) y += 1;
  const len = Math.hypot(x, y);
  return len > 0 ? { x: x / len, y: y / len, moving: true } : { x: 0, y: 0, moving: false };
}
