import { ISLETS, CAUSEWAYS, isletByKey } from '../data/islets.js';
import { NODE_TYPES } from '../data/forage.js';
import { CREATURES } from '../data/creatures.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../config.js';
import { TAU, clamp, distance, hashString, mulberry32, pointSegmentDistance } from '../utils.js';

export function shapeFactor(islet, theta) {
  const s = islet.seed * 0.173;
  return 1
    + 0.072 * Math.sin(theta * 3 + s)
    + 0.043 * Math.sin(theta * 5 - s * 1.7)
    + 0.026 * Math.cos(theta * 8 + s * 0.43);
}

export function isletMetric(islet, x, y) {
  const dx = (x - islet.x) / islet.rx;
  const dy = (y - islet.y) / islet.ry;
  const theta = Math.atan2(dy, dx);
  const radial = Math.hypot(dx, dy);
  return radial / Math.max(0.78, shapeFactor(islet, theta));
}

export function traceIsletPath(ctx, islet, scale = 1, steps = 96) {
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * TAU;
    const radius = shapeFactor(islet, theta) * scale;
    const x = islet.x + Math.cos(theta) * islet.rx * radius;
    const y = islet.y + Math.sin(theta) * islet.ry * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function createArchipelago() {
  const world = {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    islets: ISLETS.map((islet) => ({ ...islet })),
    causeways: [],
    resources: [],
    creatures: [],
    structures: [],
    resourceSeq: 1,
    creatureSeq: 1,
    structureSeq: 1,
  };

  world.causeways = CAUSEWAYS.map((causeway) => ({
    ...causeway,
    aIslet: isletByKey(causeway.a),
    bIslet: isletByKey(causeway.b),
  }));

  for (const islet of world.islets) {
    scatterResourceNodes(world, islet);
    spawnIsletCreatures(world, islet);
  }
  return world;
}

function scatterResourceNodes(world, islet) {
  const random = mulberry32(hashString(`resources:${islet.key}`));
  for (const [type, count] of Object.entries(islet.resourceMix)) {
    const def = NODE_TYPES[type];
    if (!def) continue;
    for (let i = 0; i < count; i++) {
      const point = randomPointOnIslet(islet, random, def.edge);
      world.resources.push({
        id: world.resourceSeq++,
        type,
        islet: islet.key,
        x: point.x,
        y: point.y,
        amount: 2 + Math.floor(random() * 3),
        maxAmount: 4,
        respawn: 0,
        wobble: random() * TAU,
      });
    }
  }
}

function spawnIsletCreatures(world, islet) {
  const random = mulberry32(hashString(`creatures:${islet.key}`));
  for (const speciesId of islet.creatureMix) {
    const def = CREATURES[speciesId];
    if (!def) continue;
    const edge = def.habitat === 'shore' || def.habitat === 'shallow';
    const point = randomPointOnIslet(islet, random, edge);
    world.creatures.push({
      id: world.creatureSeq++,
      species: speciesId,
      islet: islet.key,
      x: point.x,
      y: point.y,
      homeX: point.x,
      homeY: point.y,
      vx: 0,
      vy: 0,
      angle: random() * TAU,
      hp: def.hp,
      maxHp: def.hp,
      mode: 'wander',
      telegraph: 0,
      cooldown: random() * 1.5,
      wanderTimer: 0,
      targetX: point.x,
      targetY: point.y,
      dead: false,
      hitFlash: 0,
      labelTimer: 0,
    });
  }
}

export function randomPointOnIslet(islet, random, edge = false) {
  const theta = random() * TAU;
  const radial = edge ? 0.86 + random() * 0.18 : 0.22 + Math.sqrt(random()) * 0.56;
  const factor = shapeFactor(islet, theta);
  return {
    x: islet.x + Math.cos(theta) * islet.rx * factor * radial,
    y: islet.y + Math.sin(theta) * islet.ry * factor * radial,
  };
}

export function nearestIslet(world, x, y) {
  let best = null;
  let bestMetric = Infinity;
  for (const islet of world.islets) {
    const metric = isletMetric(islet, x, y);
    if (metric < bestMetric) {
      bestMetric = metric;
      best = islet;
    }
  }
  return { islet: best, metric: bestMetric };
}

export function terrainAt(world, x, y, tide = 0) {
  const nearest = nearestIslet(world, x, y);
  const landEdge = 1 - tide * 0.06;
  const shelfEdge = 1.31 - tide * 0.025;
  let terrain = 'deep';
  let islet = nearest.islet;
  let metric = nearest.metric;

  if (metric <= landEdge) terrain = 'land';
  else if (metric <= shelfEdge) terrain = 'shallow';

  let causewayDistance = Infinity;
  for (const causeway of world.causeways) {
    const d = pointSegmentDistance(
      x, y,
      causeway.aIslet.x, causeway.aIslet.y,
      causeway.bIslet.x, causeway.bIslet.y,
    );
    causewayDistance = Math.min(causewayDistance, d - causeway.width);
    if (tide < -0.18 && d < causeway.width) {
      terrain = 'land';
    } else if (tide < 0.55 && d < causeway.width + 30 && terrain === 'deep') {
      terrain = 'shallow';
    }
  }

  return { terrain, islet, metric, causewayDistance };
}

export function addStructure(world, type, x, y, angle = 0) {
  const structure = {
    id: world.structureSeq++,
    type,
    x,
    y,
    angle,
    lit: type === 'campfire',
    fuel: type === 'campfire' ? 72 : 0,
    builtAt: 0,
    waterStored: 0,
  };
  world.structures.push(structure);
  return structure;
}

export function updateResourceRespawn(world, dt) {
  for (const node of world.resources) {
    if (node.amount <= 0) {
      node.respawn -= dt;
      if (node.respawn <= 0) {
        node.amount = 1 + Math.floor(Math.random() * 2);
      }
    }
  }
}

export function nearestResource(world, x, y, range = Infinity) {
  let best = null;
  let bestDistance = range;
  for (const node of world.resources) {
    if (node.amount <= 0) continue;
    const d = distance(x, y, node.x, node.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = node;
    }
  }
  return best ? { node: best, distance: bestDistance } : null;
}

export function nearestStructure(world, x, y, range = Infinity, type = null) {
  let best = null;
  let bestDistance = range;
  for (const structure of world.structures) {
    if (type && structure.type !== type) continue;
    const d = distance(x, y, structure.x, structure.y);
    if (d < bestDistance) {
      bestDistance = d;
      best = structure;
    }
  }
  return best ? { structure: best, distance: bestDistance } : null;
}

export function countStructure(world, type) {
  return world.structures.filter((structure) => structure.type === type).length;
}

export function clampToWorld(world, x, y, margin = 20) {
  return {
    x: clamp(x, margin, world.width - margin),
    y: clamp(y, margin, world.height - margin),
  };
}
