import { createGameState, consumeEdible, addFloater, markUiDirty } from './state.js';
import { createArchipelago } from './world/archipelago.js';
import { createInput } from './input.js';
import { createTerrainCache } from './render/terrain-cache.js';
import { renderWorld } from './render/world-renderer.js';
import { updateEffects } from './render/effects-renderer.js';
import { updateTimeWeather } from './systems/time-weather.js';
import { updateSurvivalNeeds } from './systems/survival-needs.js';
import { updatePlayerInteraction } from './systems/interaction.js';
import { updateCreatureAI } from './systems/creature-ai.js';
import { updateProgressAndDiscovery } from './systems/progress-rescue.js';
import { applyShotStaging, maintainShotStaging } from './staging.js';
import { updateHud, updateScreenPanels, hotbarItems, setStatusLine } from './ui/hud.js';
import { initCraftBook, updateCraftBook } from './ui/craftbook.js';
import { initJournal, updateJournal } from './ui/journal.js';
import { initEndScreens } from './ui/endscreens.js';
import { startMonsoonAudio, updateMonsoonAudio } from './audio-monsoon.js';
import { ITEMS } from './data/items.js';

const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const state = createGameState();
const world = createArchipelago();
const input = createInput(canvas);
state.worldWidth = world.width;
state.worldHeight = world.height;

applyShotStaging(state, world);
initCraftBook(state, world);
initJournal(state);
initEndScreens(state);

window.__PULAU_LAPAR_STATE = state;
window.__PULAU_LAPAR_WORLD = world;

window.addEventListener('pointerdown', startMonsoonAudio, { once: true });
window.addEventListener('keydown', startMonsoonAudio, { once: true });

let width = 0;
let height = 0;
let last = performance.now();
const terrainCache = createTerrainCache(world);
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
requestAnimationFrame(frame);

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;

  maintainShotStaging(state);
  handleHotkeys(state, input);

  updateTimeWeather(state, dt);
  if (state.mode === 'play') {
    updatePlayerInteraction(state, world, input, dt);
    updateCreatureAI(state, world, dt);
    updateSurvivalNeeds(state, world, dt);
    updateProgressAndDiscovery(state, world);
  } else {
    updateSurvivalNeeds(state, world, dt);
  }

  updateEffects(state, dt);
  renderWorld(ctx, state, world, terrainCache, width, height, dt);
  updateHud(state, world);
  updateScreenPanels(state, world);
  updateCraftBook(state, world);
  updateJournal(state);
  updateMonsoonAudio(state, world, dt);
  updateStatusLine(state);

  input.endFrame();
  requestAnimationFrame(frame);
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleHotkeys(state, input) {
  if (state.mode === 'title' && (input.wasPressed('Enter') || input.wasPressed('Space'))) {
    state.mode = 'play';
    markUiDirty(state);
    return;
  }
  if (state.mode !== 'play') return;

  if (input.wasPressed('KeyC')) {
    state.craftOpen = !state.craftOpen;
    if (state.craftOpen) state.journalOpen = false;
    markUiDirty(state);
  }
  if (input.wasPressed('KeyJ') || input.wasPressed('KeyH')) {
    state.journalOpen = !state.journalOpen;
    if (state.journalOpen) state.craftOpen = false;
    markUiDirty(state);
  }
  if (input.wasPressed('Escape')) {
    state.craftOpen = false;
    state.journalOpen = false;
    markUiDirty(state);
  }

  for (let i = 0; i < 10; i++) {
    const code = i === 9 ? 'Digit0' : `Digit${i + 1}`;
    if (input.wasPressed(code)) {
      state.selectedSlot = i;
      state.hotbarDirty = true;
    }
  }
  if (input.wasPressed('KeyF')) consumeSelected(state);
}

function consumeSelected(state) {
  const itemId = hotbarItems(state)[state.selectedSlot];
  const item = ITEMS[itemId];
  if (!item) return;
  if (!consumeEdible(state, itemId)) {
    addFloater(state, state.player.x, state.player.y - 36, `${item.name} is not for eating`, '#d79c84', 13);
  }
}

function updateStatusLine(state) {
  const p = state.player;
  setStatusLine(`PULAU LAPAR day ${state.day}, health ${Math.round(p.hp)}, hunger ${Math.round(p.hunger)}, hydration ${Math.round(p.hydration)}, warmth ${Math.round(p.warmth)}`);
}
