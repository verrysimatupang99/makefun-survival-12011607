import { CREATURES } from '../data/creatures.js';
import { terrainAt } from '../world/archipelago.js';
import { damagePlayer } from './interaction.js';
import { angleTo, clamp, distance, TAU } from '../utils.js';

export function updateCreatureAI(state, world, dt) {
  for (const creature of world.creatures) {
    creature.hitFlash = Math.max(0, creature.hitFlash - dt);
    creature.labelTimer = Math.max(0, creature.labelTimer - dt);
    if (creature.dead) continue;
    if (state.freezeAi) continue;

    const def = CREATURES[creature.species];
    const p = state.player;
    const d = distance(creature.x, creature.y, p.x, p.y);
    if (d < 170) {
      state.stats.creaturesSeen[creature.species] = true;
      creature.labelTimer = Math.max(creature.labelTimer, 0.25);
    }

    creature.cooldown = Math.max(0, creature.cooldown - dt);
    if (creature.mode === 'strike') updateStrike(state, world, creature, def, dt);
    else if (creature.mode === 'telegraph') updateTelegraph(state, world, creature, def, dt);
    else if (creature.mode === 'flee') updateFlee(state, world, creature, def, dt);
    else updateWanderOrAggro(state, world, creature, def, d, dt);
  }
}

function updateWanderOrAggro(state, world, creature, def, playerDistance, dt) {
  const p = state.player;
  const playerInHabitat = habitatAcceptsPlayer(state, world, def);
  const aggravated = playerDistance < def.aggro && playerInHabitat && state.mode === 'play';

  if (aggravated && isHunter(def) && creature.cooldown <= 0) {
    creature.mode = 'telegraph';
    creature.telegraph = Math.max(creature.telegraph, 0.04);
    creature.angle = angleTo(creature.x, creature.y, p.x, p.y);
    return;
  }

  if ((def.temperament === 'skittish' || def.temperament === 'passive') && playerDistance < def.aggro * 0.58) {
    creature.mode = 'flee';
    creature.wanderTimer = 0.8;
    creature.angle = angleTo(p.x, p.y, creature.x, creature.y);
    return;
  }

  creature.wanderTimer -= dt;
  if (creature.wanderTimer <= 0) {
    creature.wanderTimer = 1.4 + Math.random() * 2.8;
    const radius = def.temperament === 'passive' ? 55 : 110;
    creature.targetX = creature.homeX + (Math.random() - 0.5) * radius * 2;
    creature.targetY = creature.homeY + Math.random() * radius * 2 - radius;
  }
  moveToward(state, world, creature, creature.targetX, creature.targetY, def.speed * 0.32, dt);
}

function updateTelegraph(state, world, creature, def, dt) {
  const p = state.player;
  creature.angle = angleTo(creature.x, creature.y, p.x, p.y);
  const rate = def.temperament === 'ambush' ? 1.7 : def.temperament === 'swarm' ? 1.35 : 0.92;
  creature.telegraph = clamp(creature.telegraph + dt * rate, 0, 1);
  if (creature.telegraph >= 1) {
    creature.mode = 'strike';
    creature.strikeTime = def.temperament === 'apex' ? 0.52 : 0.38;
    creature.strikeHit = false;
    creature.strikeAngle = creature.angle;
  }
}

function updateStrike(state, world, creature, def, dt) {
  const p = state.player;
  creature.strikeTime -= dt;
  const speed = def.speed * (def.temperament === 'apex' ? 2.5 : 2.05);
  moveCreature(state, world, creature, Math.cos(creature.strikeAngle) * speed * dt, Math.sin(creature.strikeAngle) * speed * dt);
  const hitRange = 17 + def.size * 0.45;
  if (!creature.strikeHit && distance(creature.x, creature.y, p.x, p.y) < hitRange) {
    creature.strikeHit = true;
    damagePlayer(state, world, def.damage, def.name);
  }
  if (creature.strikeTime <= 0) {
    creature.mode = 'wander';
    creature.telegraph = 0;
    creature.cooldown = def.temperament === 'swarm' ? 1.1 : 1.8 + Math.random() * 1.2;
  }
}

function updateFlee(state, world, creature, def, dt) {
  creature.wanderTimer -= dt;
  const p = state.player;
  creature.angle = angleTo(p.x, p.y, creature.x, creature.y);
  moveCreature(state, world, creature, Math.cos(creature.angle) * def.speed * 1.25 * dt, Math.sin(creature.angle) * def.speed * 1.25 * dt);
  if (creature.wanderTimer <= 0) creature.mode = 'wander';
}

function moveToward(state, world, creature, tx, ty, speed, dt) {
  const d = distance(creature.x, creature.y, tx, ty);
  if (d < 6) return;
  const angle = angleTo(creature.x, creature.y, tx, ty);
  creature.angle = angle;
  moveCreature(state, world, creature, Math.cos(angle) * speed * dt, Math.sin(angle) * speed * dt);
}

function moveCreature(state, world, creature, dx, dy) {
  const def = CREATURES[creature.species];
  const nx = creature.x + dx;
  const ny = creature.y + dy;
  const ground = terrainAt(world, nx, ny, state.tide);
  if (!creatureCanEnter(def, ground.terrain)) {
    creature.targetX = creature.homeX + (Math.random() - 0.5) * 120;
    creature.targetY = creature.homeY + (Math.random() - 0.5) * 120;
    creature.angle += Math.PI * 0.65;
    return;
  }
  creature.x = nx;
  creature.y = ny;
}

function creatureCanEnter(def, terrain) {
  if (def.habitat === 'land') return terrain === 'land' || terrain === 'shallow';
  if (def.habitat === 'shore') return terrain !== 'deep';
  return true;
}

function habitatAcceptsPlayer(state, world, def) {
  const ground = terrainAt(world, state.player.x, state.player.y, state.tide).terrain;
  if (def.habitat === 'shallow') return ground !== 'land' || state.tide > 0.15 || def.id === 'crocodile';
  if (def.habitat === 'shore') return ground !== 'deep';
  return ground === 'land' || ground === 'shallow';
}

function isHunter(def) {
  return ['hostile', 'apex', 'ambush', 'swarm', 'wary', 'defensive'].includes(def.temperament);
}
