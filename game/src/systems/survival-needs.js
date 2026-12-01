import { clamp, distance } from '../utils.js';
import { nearestStructure } from '../world/archipelago.js';
import { isNight } from './time-weather.js';
import { addFloater } from '../state.js';

export function updateSurvivalNeeds(state, world, dt) {
  updateCampStructures(state, world, dt);
  if (state.freezeVitals || state.mode !== 'play') return;

  const p = state.player;
  const rain = state.weather.intensity;
  const night = isNight(state);
  const nearFire = nearestStructure(world, p.x, p.y, 125, 'campfire');
  const nearShelter = nearestStructure(world, p.x, p.y, 105, 'leafShelter');
  const inWater = p.swimming;

  p.hunger = clamp(p.hunger - dt * (0.105 + (p.stamina < 25 ? 0.025 : 0)), 0, 100);
  p.hydration = clamp(p.hydration - dt * (0.14 + rain * 0.018 + (inWater ? 0.04 : 0)), 0, 100);

  let warmthDelta = -dt * (0.035 + rain * 0.22 + (night ? 0.1 : 0) + (inWater ? 0.24 : 0));
  if (nearFire?.structure?.lit) warmthDelta += dt * 0.64;
  if (nearShelter) warmthDelta += dt * 0.25;
  p.warmth = clamp(p.warmth + warmthDelta, 0, 100);

  if (!inWater && p.stamina < 100) {
    p.stamina = clamp(p.stamina + dt * (p.hunger > 20 ? 9.5 : 4), 0, 100);
  }

  let healthDelta = 0;
  if (p.hunger <= 0) healthDelta -= 2.6;
  if (p.hydration <= 0) healthDelta -= 3.4;
  if (p.warmth <= 0) healthDelta -= 2.2;
  if (p.hunger > 42 && p.hydration > 36 && p.warmth > 28 && p.hp < 100) healthDelta += 0.85;
  p.hp = clamp(p.hp + healthDelta * dt, 0, 100);

  if (p.hp <= 0) {
    state.mode = 'ended';
    state.ended = 'collapsed';
    state.endReason = collapseReason(p);
    state.uiDirty = true;
  }
}

function updateCampStructures(state, world, dt) {
  let anyFire = false;
  let shelter = false;
  let catcher = false;
  for (const structure of world.structures) {
    if (structure.type === 'campfire') {
      if (structure.lit) {
        structure.fuel -= dt * 0.23;
        if (structure.fuel <= 0) {
          structure.lit = false;
          structure.fuel = 0;
        }
      }
      anyFire ||= structure.lit;
    } else if (structure.type === 'leafShelter') shelter = true;
    else if (structure.type === 'rainCatcher') {
      catcher = true;
      structure.waterStored = clamp((structure.waterStored ?? 0) + dt * state.weather.rain * 0.035, 0, 4);
    }
  }
  state.camp.fireLit = anyFire;
  state.camp.shelterBuilt = shelter;
  state.camp.rainCatcherBuilt = catcher;
}

function collapseReason(player) {
  if (player.hydration <= 0) return 'dehydration under the monsoon sun';
  if (player.hunger <= 0) return 'hunger after too many empty days';
  if (player.warmth <= 0) return 'exposure in the cold rain';
  return 'wounds and exhaustion';
}

export function drinkFromRainCatcher(state, structure) {
  const stored = Math.floor(structure.waterStored ?? 0);
  if (stored <= 0) {
    addFloater(state, structure.x, structure.y - 34, 'no water caught yet', '#9fc4bd', 13);
    return false;
  }
  structure.waterStored -= stored;
  state.inventory.cleanWater = (state.inventory.cleanWater ?? 0) + stored;
  state.stats.rainCaught += stored;
  state.hotbarDirty = true;
  state.uiDirty = true;
  addFloater(state, structure.x, structure.y - 38, `+${stored} Air Tadah`, '#8ee2e2', 16);
  return true;
}

export function restNearShelter(state, world) {
  const p = state.player;
  const shelter = nearestStructure(world, p.x, p.y, 110, 'leafShelter');
  if (!shelter) return false;
  p.stamina = clamp(p.stamina + 30, 0, 100);
  p.warmth = clamp(p.warmth + 18, 0, 100);
  addFloater(state, p.x, p.y - 42, 'dry beneath leaves', '#d7ca91', 14);
  return true;
}
