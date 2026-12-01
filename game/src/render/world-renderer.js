import { CAMERA_CRAFT_BIAS_X } from '../config.js';
import { clamp, lerp } from '../utils.js';
import { drawTideAndWaveMotion, drawAtmosphereOverlay } from './water-atmosphere.js';
import { drawResourceNodes } from './resource-renderer.js';
import { drawStructures } from './structure-renderer.js';
import { drawCreatures } from './creature-renderer.js';
import { drawPlayer } from './player-renderer.js';
import { drawWorldEffects, drawScreenFeedback } from './effects-renderer.js';

export function renderWorld(ctx, state, world, terrainCache, width, height, dt) {
  updateCamera(state, width, height, dt);

  const shake = state.screenShake > 0 ? state.screenShake * 8 : 0;
  const shakeX = shake ? (Math.random() - 0.5) * shake : 0;
  const shakeY = shake ? (Math.random() - 0.5) * shake : 0;

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(Math.round(width / 2 - state.camera.x + shakeX), Math.round(height / 2 - state.camera.y + shakeY));

  const sx = clamp(state.camera.x - width / 2 - 40, 0, world.width - width - 1);
  const sy = clamp(state.camera.y - height / 2 - 40, 0, world.height - height - 1);
  const sw = Math.min(width + 80, world.width - sx);
  const sh = Math.min(height + 80, world.height - sy);
  ctx.drawImage(terrainCache.canvas, sx, sy, sw, sh, sx, sy, sw, sh);

  drawTideAndWaveMotion(ctx, state, world);
  drawResourceNodes(ctx, state, world);
  drawStructures(ctx, state, world);
  drawCreatures(ctx, state, world);
  drawPlayer(ctx, state);
  drawWorldEffects(ctx, state);

  ctx.restore();
  drawAtmosphereOverlay(ctx, state, width, height);
  drawScreenFeedback(ctx, state, width, height);
}

function updateCamera(state, width, height, dt) {
  const p = state.player;
  const uiBias = state.craftOpen || state.journalOpen ? CAMERA_CRAFT_BIAS_X : 0;
  const aimAheadX = Math.cos(p.angle) * 18;
  const aimAheadY = Math.sin(p.angle) * 14;
  const worldW = state.worldWidth ?? 2900;
  const worldH = state.worldHeight ?? 2050;
  const targetX = clamp(p.x + uiBias + aimAheadX, width / 2, worldW - width / 2);
  const targetY = clamp(p.y + aimAheadY, height / 2, worldH - height / 2);
  const ease = state.shot ? 1 : 1 - Math.exp(-dt * 5.8);
  state.camera.x = lerp(state.camera.x, targetX, ease);
  state.camera.y = lerp(state.camera.y, targetY, ease);
}
