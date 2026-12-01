import { ITEMS } from './data/items.js';
import { QUALITY } from './config.js';
import { clamp } from './utils.js';

export function createGameState() {
  return {
    mode: 'title',
    ended: null,
    endReason: '',
    shot: null,
    time: 0,
    elapsed: 0,
    day: 1,
    clock01: 0.28,
    tide: 0.12,
    tideRate: 0,
    freezeTime: false,
    freezeVitals: false,
    freezeAi: false,
    player: {
      x: 650,
      y: 1120,
      vx: 0,
      vy: 0,
      radius: 13,
      angle: -0.4,
      hp: 100,
      hunger: 88,
      hydration: 82,
      warmth: 78,
      stamina: 100,
      attackCooldown: 0,
      hurtCooldown: 0,
      step: 0,
      swimming: false,
    },
    camera: { x: 650, y: 1120, zoom: 1 },
    mouseWorld: { x: 700, y: 1080 },
    weather: {
      frontName: 'Gerimis Bakau',
      rain: 0.28,
      target: 0.28,
      intensity: 0.32,
      wind: 12,
      pressure: 1004,
      lightning: 0,
      thunderTimer: 5,
    },
    inventory: {
      driftwood: 2,
      stone: 1,
      coconut: 1,
    },
    tools: {},
    crafted: {},
    selectedSlot: 0,
    craftOpen: false,
    craftTab: 'all',
    journalOpen: false,
    helpOpen: false,
    prompt: 'WASD move · E gather · LMB strike · C recipes',
    objective: { stage: 0, text: 'Kumpulkan pecahan kapal dan nyalakan api — gather wreckage and light a fire' },
    stats: {
      isletsVisited: { wreck: true },
      craftedCount: 0,
      cooked: 0,
      gathered: 0,
      creaturesSeen: {},
      creaturesBested: {},
      damageTaken: 0,
      mealsEaten: 0,
      rainCaught: 0,
      distance: 0,
    },
    camp: {
      fireLit: false,
      shelterBuilt: false,
      rainCatcherBuilt: false,
      raftReady: false,
      pyreLit: false,
    },
    rescue: { active: false, boatX: 0, boatY: 0 },
    floaters: [],
    particles: [],
    slashes: [],
    splashes: [],
    damageFlash: 0,
    screenShake: 0,
    uiDirty: true,
    journalDirty: true,
    hotbarDirty: true,
    audioStarted: false,
  };
}

export function addFloater(state, x, y, text, color = '#f0d992', size = 16) {
  state.floaters.push({ x, y, text, color, size, life: 1.35, maxLife: 1.35, vy: -24 });
  if (state.floaters.length > QUALITY.floaterCap) state.floaters.shift();
}

export function addParticles(state, x, y, color, count = 8, speed = 60, kind = 'chip') {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = speed * (0.35 + Math.random() * 0.9);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - speed * 0.22,
      color,
      kind,
      size: 2 + Math.random() * 4,
      life: 0.55 + Math.random() * 0.55,
      maxLife: 1,
    });
  }
  if (state.particles.length > QUALITY.particleCap) state.particles.splice(0, state.particles.length - QUALITY.particleCap);
}

export function addSlash(state, x, y, angle, color = '#f4d889') {
  state.slashes.push({ x, y, angle, color, life: 0.18, maxLife: 0.18 });
}

export function addInventory(state, itemId, count = 1) {
  state.inventory[itemId] = Math.max(0, (state.inventory[itemId] ?? 0) + count);
  if (state.inventory[itemId] === 0) delete state.inventory[itemId];
  state.hotbarDirty = true;
  state.uiDirty = true;
}

export function inventoryCount(state, itemId) {
  return state.inventory[itemId] ?? 0;
}

export function consumeInventory(state, itemId, count = 1) {
  if (inventoryCount(state, itemId) < count) return false;
  addInventory(state, itemId, -count);
  return true;
}

export function consumeEdible(state, itemId) {
  const item = ITEMS[itemId];
  if (!item?.consume || !consumeInventory(state, itemId, 1)) return false;
  const p = state.player;
  for (const [key, amount] of Object.entries(item.consume)) {
    p[key] = clamp((p[key] ?? 0) + amount, 0, 100);
  }
  state.stats.mealsEaten += item.kind === 'meal' ? 1 : 0;
  addFloater(state, p.x, p.y - 34, item.name, '#bde68a', 15);
  state.uiDirty = true;
  return true;
}

export function cookedMealCount(state) {
  return ['pepesFish', 'grilledPrawn', 'coconutSoup', 'roastTaro', 'crabSatay']
    .reduce((sum, id) => sum + inventoryCount(state, id), 0);
}

export function markUiDirty(state) {
  state.uiDirty = true;
  state.hotbarDirty = true;
  state.journalDirty = true;
}
