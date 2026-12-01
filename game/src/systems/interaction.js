import { ATTACK_RANGE, INTERACT_RANGE, PLAYER_RADIUS, PLAYER_SPRINT_SPEED, PLAYER_SWIM_SPEED, PLAYER_WADE_SPEED, PLAYER_WALK_SPEED } from '../config.js';
import { NODE_TYPES, TOOL_BONUS } from '../data/forage.js';
import { CREATURES } from '../data/creatures.js';
import { ITEMS } from '../data/items.js';
import { movementVector } from '../input.js';
import { clampToWorld, nearestResource, nearestStructure, terrainAt, updateResourceRespawn } from '../world/archipelago.js';
import { addFloater, addInventory, addParticles, addSlash, inventoryCount, consumeInventory } from '../state.js';
import { bestWeaponDamage, feedFire } from './crafting-cooking.js';
import { drinkFromRainCatcher, restNearShelter } from './survival-needs.js';
import { tryEmbarkRescue } from './progress-rescue.js';
import { angleDelta, angleTo, clamp, distance, TAU } from '../utils.js';

export function updatePlayerInteraction(state, world, input, dt) {
  if (state.mode !== 'play') return;
  const p = state.player;
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.hurtCooldown = Math.max(0, p.hurtCooldown - dt);

  updateAim(state, input);
  updateMovement(state, world, input, dt);
  updateResourceRespawn(world, dt);

  if (input.wasPressed('KeyE')) interactNearest(state, world);
  if (input.mouse.clicked) strikeOrHarvest(state, world);

  updatePrompt(state, world);
}

function updateAim(state, input) {
  const p = state.player;
  const wx = state.camera.x + (input.mouse.x - window.innerWidth / 2);
  const wy = state.camera.y + (input.mouse.y - window.innerHeight / 2);
  state.mouseWorld.x = wx;
  state.mouseWorld.y = wy;
  if (distance(p.x, p.y, wx, wy) > 5) p.angle = angleTo(p.x, p.y, wx, wy);
}

function updateMovement(state, world, input, dt) {
  const p = state.player;
  const move = movementVector(input);
  const ground = terrainAt(world, p.x, p.y, state.tide);
  p.swimming = ground.terrain !== 'land';

  let speed = PLAYER_WALK_SPEED;
  if (ground.terrain === 'shallow') speed = PLAYER_WADE_SPEED;
  if (ground.terrain === 'deep') speed = PLAYER_SWIM_SPEED;
  const sprinting = input.down('ShiftLeft') || input.down('ShiftRight');
  if (sprinting && p.stamina > 8 && move.moving && ground.terrain === 'land') {
    speed = PLAYER_SPRINT_SPEED;
    if (!state.freezeVitals) p.stamina = clamp(p.stamina - dt * 13, 0, 100);
  }
  if (ground.terrain === 'deep' && move.moving && !state.freezeVitals) {
    p.stamina = clamp(p.stamina - dt * 8.5, 0, 100);
    if (p.stamina <= 0) damagePlayer(state, world, 3 * dt, 'rough water');
  }

  const nx = p.x + move.x * speed * dt;
  const ny = p.y + move.y * speed * dt;
  const clamped = clampToWorld(world, nx, ny, PLAYER_RADIUS + 4);
  const travelled = distance(p.x, p.y, clamped.x, clamped.y);
  state.stats.distance += travelled;
  p.x = clamped.x;
  p.y = clamped.y;
  p.vx = move.x * speed;
  p.vy = move.y * speed;
  p.step += travelled * 0.055;

  if (move.moving && ground.terrain !== 'land' && Math.random() < dt * 5) {
    state.splashes.push({ x: p.x, y: p.y + 8, life: 0.42, maxLife: 0.42, size: 8 + Math.random() * 8 });
  }
}

export function interactNearest(state, world) {
  const p = state.player;
  const structureHit = nearestStructure(world, p.x, p.y, INTERACT_RANGE);
  if (structureHit) {
    const structure = structureHit.structure;
    if (structure.type === 'campfire') return feedFire(state, world);
    if (structure.type === 'rainCatcher') return drinkFromRainCatcher(state, structure);
    if (structure.type === 'rescueRaft') return tryEmbarkRescue(state, world, structure);
    if (structure.type === 'leafShelter') return restNearShelter(state, world);
    if (structure.type === 'signalPyre') {
      addFloater(state, structure.x, structure.y - 48, 'resin smoke already speaks', '#efb15f', 13);
      return true;
    }
  }

  const resourceHit = nearestResource(world, p.x, p.y, INTERACT_RANGE);
  if (resourceHit) return harvestNode(state, world, resourceHit.node);
  addFloater(state, p.x, p.y - 34, 'nothing close enough', '#9eb8a9', 12);
  return false;
}

export function harvestNode(state, world, node) {
  const def = NODE_TYPES[node.type];
  if (!def || node.amount <= 0) return false;
  const requirement = def.tool;
  const hasRequired = !requirement || toolAvailable(state, requirement) || (node.type === 'fishShoal' && state.tools.bambooSpear);
  if (!hasRequired) {
    const toolName = ITEMS[requirement]?.name ?? 'tool';
    addFloater(state, node.x, node.y - 24, `needs ${toolName}`, '#e69a7f', 13);
    return false;
  }

  let yieldCount = 1;
  if (requirement && toolAvailable(state, requirement)) yieldCount += TOOL_BONUS[requirement] ?? 1;
  if (state.tools.wreckMachete && ['palmFrond', 'bamboo', 'driftwood', 'scrap', 'rattan'].includes(node.type)) yieldCount += 1;
  yieldCount = Math.min(yieldCount, node.amount);

  node.amount -= yieldCount;
  if (node.amount <= 0) node.respawn = 85 + Math.random() * 70;
  addInventory(state, def.yieldItem, yieldCount);
  state.stats.gathered += yieldCount;
  const itemName = ITEMS[def.yieldItem]?.name ?? def.label;
  addFloater(state, node.x, node.y - 26, `+${yieldCount} ${itemName}`, '#f0d992', 16);
  addParticles(state, node.x, node.y, def.color, 10 + yieldCount * 2, 58, node.type === 'stone' || node.type === 'scrap' ? 'chip' : 'leaf');

  if (node.type === 'shellfish' && inventoryCount(state, 'shellShard') < 2) {
    addInventory(state, 'shellShard', 1);
    addFloater(state, node.x + 12, node.y - 44, '+1 Cangkang', '#d8d0a5', 13);
  }
  state.journalDirty = true;
  return true;
}

function toolAvailable(state, required) {
  if (state.tools[required]) return true;
  if ((required === 'stoneKnife' || required === 'stoneAxe') && state.tools.wreckMachete) return true;
  return false;
}

export function strikeOrHarvest(state, world) {
  const p = state.player;
  if (p.attackCooldown > 0) return;
  p.attackCooldown = state.tools.bambooSpear ? 0.42 : 0.52;
  addSlash(state, p.x + Math.cos(p.angle) * 34, p.y + Math.sin(p.angle) * 34, p.angle);

  let target = null;
  let targetDistance = ATTACK_RANGE;
  for (const creature of world.creatures) {
    if (creature.dead) continue;
    const d = distance(p.x, p.y, creature.x, creature.y);
    if (d > targetDistance + (CREATURES[creature.species]?.size ?? 15) * 0.5) continue;
    const delta = Math.abs(angleDelta(p.angle, angleTo(p.x, p.y, creature.x, creature.y)));
    if (delta < 1.18 || d < 28) {
      target = creature;
      targetDistance = d;
    }
  }

  if (target) {
    damageCreature(state, world, target, bestWeaponDamage(state));
    return;
  }

  const resourceHit = nearestResource(world, p.x + Math.cos(p.angle) * 34, p.y + Math.sin(p.angle) * 34, 58);
  if (resourceHit) harvestNode(state, world, resourceHit.node);
}

export function damageCreature(state, world, creature, amount) {
  const def = CREATURES[creature.species];
  creature.hp -= amount;
  creature.hitFlash = 0.18;
  creature.mode = def.temperament === 'skittish' || def.temperament === 'passive' ? 'flee' : 'telegraph';
  creature.telegraph = Math.max(creature.telegraph, 0.16);
  creature.angle = angleTo(creature.x, creature.y, state.player.x, state.player.y);
  state.stats.creaturesSeen[creature.species] = true;
  addFloater(state, creature.x, creature.y - 24, `-${Math.round(amount)}`, '#ff8b73', 14);
  addParticles(state, creature.x, creature.y, '#b8463e', 8, 48, 'hit');

  if (creature.hp <= 0 && !creature.dead) {
    creature.dead = true;
    state.stats.creaturesBested[creature.species] = true;
    addFloater(state, creature.x, creature.y - 36, `${def.name} bested`, '#f2d37e', 15);
    for (const [itemId, count] of Object.entries(def.drops)) {
      addInventory(state, itemId, count);
      addFloater(state, creature.x + 12, creature.y - 52, `+${count} ${ITEMS[itemId]?.name ?? itemId}`, '#d9c47e', 13);
    }
    state.journalDirty = true;
  }
  state.uiDirty = true;
}

export function damagePlayer(state, world, amount, source = 'danger') {
  const p = state.player;
  if (p.hurtCooldown > 0 && amount > 1) return;
  p.hp = clamp(p.hp - amount, 0, 100);
  p.hurtCooldown = amount > 1 ? 0.34 : p.hurtCooldown;
  state.damageFlash = Math.max(state.damageFlash, 0.46);
  state.screenShake = Math.max(state.screenShake, amount > 1 ? 0.28 : 0.08);
  state.stats.damageTaken += amount;
  if (amount >= 1) addFloater(state, p.x, p.y - 42, `-${Math.ceil(amount)} ${source}`, '#ff7868', 15);
  if (p.hp <= 0) {
    state.mode = 'ended';
    state.ended = 'collapsed';
    state.endReason = `brought down by ${source}`;
  }
}

function updatePrompt(state, world) {
  const p = state.player;
  const structureHit = nearestStructure(world, p.x, p.y, INTERACT_RANGE);
  if (structureHit) {
    const type = structureHit.structure.type;
    const label = {
      campfire: 'E feed Api Unggun with Kayu Apung',
      rainCatcher: 'E collect Air Tadah',
      rescueRaft: 'E embark when smoke and provisions are ready',
      leafShelter: 'E rest beneath Pondok Daun',
      signalPyre: 'Tugu Suar smoke marks the sea lane',
      dryingRack: 'Para-para keeps provisions honest',
    }[type] ?? 'E use camp work';
    state.prompt = `${label} · LMB strike/harvest · C recipes`;
    return;
  }

  const resourceHit = nearestResource(world, p.x, p.y, INTERACT_RANGE);
  if (resourceHit) {
    const def = NODE_TYPES[resourceHit.node.type];
    state.prompt = `E ${def.verb} ${def.label} · LMB harvest · C recipes`;
    return;
  }
  state.prompt = state.craftOpen ? 'choose a recipe · ingredients glow when complete' : 'WASD move · E gather/use · LMB strike · C recipes · J journal';
}
