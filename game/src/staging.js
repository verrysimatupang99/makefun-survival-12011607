import { CREATURE_IDS_12 } from './data/creatures.js';
import { addFloater, addParticles } from './state.js';
import { addStructure } from './world/archipelago.js';

export function applyShotStaging(state, world) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return false;
  state.shot = shot;
  state.mode = 'play';
  state.freezeAi = true;
  state.freezeTime = true;
  state.freezeVitals = true;
  state.helpOpen = false;
  seedInventory(state);
  for (const id of CREATURE_IDS_12) state.stats.creaturesSeen[id] = true;

  if (shot === 'craft') stageCraft(state, world);
  else if (shot === 'storm') stageStorm(state, world);
  else if (shot === 'rescue') stageRescue(state, world);
  else stageCover(state, world);

  state.camera.x = state.player.x + 58;
  state.camera.y = state.player.y;
  state.uiDirty = true;
  state.hotbarDirty = true;
  state.journalDirty = true;
  return true;
}

export function maintainShotStaging(state) {
  if (!state.shot) return;
  state.helpOpen = false;
  if (state.shot === 'cover') {
    state.craftOpen = true;
    state.journalOpen = false;
    state.weather.rain = 0.72;
    state.weather.intensity = 0.74;
    keepFloaters(state, ['+2 Kayu Apung', '+1 Getah Damar'], [[-122, 22], [106, -36]]);
  } else if (state.shot === 'craft') {
    state.craftOpen = true;
    state.journalOpen = false;
    state.weather.rain = 0.31;
    state.weather.intensity = 0.36;
    keepFloaters(state, ['+Pepes Ikan', '+2 Serat Gelagah', '+1 Air Tadah'], [[-118, -24], [88, -66], [20, 54]]);
    const list = document.getElementById('craft-list');
    if (list) list.scrollTop = 0;
  } else if (state.shot === 'storm') {
    state.craftOpen = false;
    state.journalOpen = true;
    state.weather.rain = 0.96;
    state.weather.intensity = 0.95;
    state.weather.lightning = Math.max(state.weather.lightning, 0.16);
    keepFloaters(state, ['warmth falling', 'tide rising'], [[-154, 58], [126, 88]]);
  } else if (state.shot === 'rescue') {
    state.craftOpen = false;
    state.journalOpen = false;
    state.weather.rain = 0.34;
    state.weather.intensity = 0.38;
    state.rescue.active = true;
    state.ended = 'rescued';
    state.mode = 'ended';
  }
}

function keepFloaters(state, texts, offsets = [[-96, -64], [82, -84], [8, -116]]) {
  texts.forEach((text, index) => {
    const [ox, oy] = offsets[index % offsets.length];
    const x = state.player.x + ox;
    const y = state.player.y + oy;
    let floater = state.floaters.find((entry) => entry.text === text);
    if (!floater) {
      addFloater(state, x, y, text, index === 0 ? '#f0d992' : index === 1 ? '#ffbc71' : '#9fdde0', index === 0 ? 18 : 15);
      floater = state.floaters[state.floaters.length - 1];
    }
    floater.x = x;
    floater.y = y;
    floater.life = floater.maxLife;
  });
}

function seedInventory(state) {
  state.inventory = {
    driftwood: 9, palmFrond: 7, stone: 8, bamboo: 6, reedFiber: 7, rattan: 6, scrap: 4, resin: 5, coconut: 3, cleanWater: 3,
    taro: 3, shellfish: 4, rawFish: 2, prawn: 3, crabMeat: 2, boarMeat: 1, shellShard: 2, feather: 1,
    stoneKnife: 1, stoneAxe: 1, bambooSpear: 1, rattanRod: 1, mangroveTrap: 1,
    pepesFish: 1, grilledPrawn: 1, coconutSoup: 1,
  };
  state.tools = { stoneKnife: true, stoneAxe: true, bambooSpear: true, rattanRod: true, mangroveTrap: true };
  state.selectedSlot = 0;
}

function setVitals(state, hp, hunger, hydration, warmth, stamina) {
  Object.assign(state.player, { hp, hunger, hydration, warmth, stamina });
}

function setCrafted(state, ids) {
  state.crafted = {};
  ids.forEach((id, index) => { state.crafted[id] = 1 + (index % 2); });
  state.stats.craftedCount = Object.keys(state.crafted).length;
}

function placePlayer(state, x, y, angle = -0.2) {
  state.player.x = x;
  state.player.y = y;
  state.player.angle = angle;
  state.mouseWorld.x = x + Math.cos(angle) * 54;
  state.mouseWorld.y = y + Math.sin(angle) * 54;
}

function moveCreature(world, species, x, y, angle = 0, telegraph = 0) {
  const creature = world.creatures.find((entry) => entry.species === species && !entry.dead);
  if (!creature) return null;
  creature.x = x;
  creature.y = y;
  creature.homeX = x;
  creature.homeY = y;
  creature.angle = angle;
  creature.telegraph = telegraph;
  creature.mode = telegraph > 0 ? 'telegraph' : 'wander';
  creature.labelTimer = 2;
  return creature;
}

function moveNode(world, type, x, y, ordinal = 0) {
  const nodes = world.resources.filter((node) => node.type === type);
  const node = nodes[ordinal] ?? nodes[0];
  if (!node) return null;
  node.x = x;
  node.y = y;
  node.amount = Math.max(node.amount, 3);
  return node;
}

function campCluster(state, world, x, y, raft = false) {
  const fire = addStructure(world, 'campfire', x - 72, y + 42, 0.12);
  fire.lit = true;
  fire.fuel = 94;
  addStructure(world, 'leafShelter', x + 65, y + 58, -0.22);
  addStructure(world, 'rainCatcher', x + 108, y - 16, 0.12).waterStored = 2.7;
  addStructure(world, 'dryingRack', x - 12, y - 74, 0.04);
  if (raft) addStructure(world, 'rescueRaft', x + 158, y + 82, -0.2);
  state.camp.fireLit = true;
  state.camp.shelterBuilt = true;
  state.camp.rainCatcherBuilt = true;
}

function stageCover(state, world) {
  state.craftTab = 'camp';
  state.day = 3;
  state.clock01 = 0.755;
  state.elapsed = 58;
  state.tide = -0.34;
  Object.assign(state.weather, { frontName: 'Badai Damar', rain: 0.72, target: 0.72, intensity: 0.74, wind: 34, pressure: 986, lightning: 0 });
  placePlayer(state, 710, 1165, -0.24);
  setVitals(state, 78, 62, 53, 69, 91);
  setCrafted(state, ['stoneKnife', 'stoneAxe', 'bambooSpear', 'rattanRod', 'mangroveTrap', 'campfire', 'leafShelter', 'rainCatcher', 'pepesFish']);
  state.stats.isletsVisited = { wreck: true, coconut: true, mangrove: true };
  state.stats.cooked = 2;
  state.stats.rainCaught = 1;
  state.stats.creaturesBested = { crab: true, mudskipper: true };
  state.objective.stage = 2;
  state.objective.text = 'Masak 2 makanan panas dan tadah air — cook 2 hot meals and catch rain';
  campCluster(state, world, 710, 1165, true);

  moveCreature(world, 'boar', 574, 1120, 0.02, 0.68);
  moveCreature(world, 'crocodile', 850, 1050, Math.PI * 0.86, 0.52);
  moveCreature(world, 'crab', 623, 1245, 1.1, 0);
  moveCreature(world, 'monitor', 852, 1292, -2.6, 0);
  moveCreature(world, 'egret', 825, 1110, -1.4, 0);
  moveNode(world, 'driftwood', 594, 1195, 0);
  moveNode(world, 'scrap', 902, 1262, 0);
  moveNode(world, 'resin', 798, 1198, 0);
  moveNode(world, 'shellfish', 848, 1218, 0);
  addParticles(state, 635, 1211, '#9b7148', 14, 62, 'chip');
  addParticles(state, 638, 1207, '#ff9c48', 8, 30, 'ember');
  state.prompt = 'E wrench Kayu Apung · LMB meet the boar charge · C recipes';
}

function stageCraft(state, world) {
  state.craftTab = 'meal';
  state.day = 4;
  state.clock01 = 0.55;
  state.elapsed = 96;
  state.tide = -0.72;
  Object.assign(state.weather, { frontName: 'Gerimis Bakau', rain: 0.31, target: 0.31, intensity: 0.36, wind: 19, pressure: 997, lightning: 0 });
  placePlayer(state, 1265, 1485, 0.4);
  setVitals(state, 86, 71, 66, 78, 92);
  setCrafted(state, ['stoneKnife', 'stoneAxe', 'bambooSpear', 'rattanRod', 'mangroveTrap', 'campfire', 'leafShelter', 'rainCatcher', 'dryingRack', 'pepesFish']);
  state.stats.isletsVisited = { wreck: true, coconut: true, mangrove: true, marsh: true };
  state.stats.cooked = 3;
  state.stats.rainCaught = 2;
  state.stats.creaturesBested = { crab: true, mudskipper: true, prawn: true };
  state.objective.stage = 2;
  state.objective.text = 'Masak 2 makanan panas dan tadah air — cook 2 hot meals and catch rain';
  campCluster(state, world, 1265, 1485, false);
  moveCreature(world, 'egret', 1185, 1415, 0.6, 0);
  moveCreature(world, 'prawn', 1350, 1544, 0.2, 0);
  moveCreature(world, 'mudskipper', 1190, 1540, 0.2, 0);
  moveCreature(world, 'hornet', 1365, 1430, -1.8, 0.28);
  moveNode(world, 'reedFiber', 1190, 1488, 0);
  moveNode(world, 'taro', 1342, 1472, 0);
  moveNode(world, 'prawnPool', 1328, 1548, 0);
  addParticles(state, 1210, 1515, '#c2aa5f', 18, 56, 'leaf');
  state.prompt = 'the recipe book is open — meals need a lit Api Unggun';
}

function stageStorm(state, world) {
  state.day = 7;
  state.clock01 = 0.89;
  state.elapsed = 142;
  state.tide = 0.66;
  Object.assign(state.weather, { frontName: 'Langit Retak', rain: 0.96, target: 0.96, intensity: 0.95, wind: 43, pressure: 982, lightning: 0.32 });
  placePlayer(state, 1768, 905, -2.65);
  setVitals(state, 54, 39, 43, 31, 67);
  setCrafted(state, ['stoneKnife', 'stoneAxe', 'bambooSpear', 'rattanRod', 'wreckMachete', 'mangroveTrap', 'campfire', 'leafShelter', 'rainCatcher', 'dryingRack', 'pepesFish', 'grilledPrawn']);
  state.stats.isletsVisited = { wreck: true, coconut: true, mangrove: true, marsh: true, basalt: true };
  state.stats.cooked = 4;
  state.stats.rainCaught = 3;
  state.stats.creaturesBested = { crab: true, mudskipper: true, prawn: true, snake: true };
  state.objective.stage = 3;
  state.objective.text = 'Buat Sampan Rakit di Gosong Tulang — build the rescue raft';
  const fire = addStructure(world, 'campfire', 1710, 944, 0.1);
  fire.lit = true;
  fire.fuel = 48;
  addStructure(world, 'leafShelter', 1818, 956, -0.25);
  moveCreature(world, 'crocodile', 1875, 845, Math.PI * 0.96, 0.82);
  moveCreature(world, 'snake', 1695, 855, 0.1, 0.74);
  moveCreature(world, 'hornet', 1830, 780, -2.0, 0.5);
  moveCreature(world, 'owl', 1718, 798, 1.3, 0);
  moveNode(world, 'resin', 1728, 875, 0);
  moveNode(world, 'rattan', 1810, 906, 0);
  addParticles(state, 1768, 905, '#6f5035', 10, 50, 'chip');
  state.prompt = 'red tells mean move now — warmth falls fastest in rain';
}

function stageRescue(state, world) {
  state.day = 9;
  state.clock01 = 0.285;
  state.elapsed = 160;
  state.tide = -0.82;
  Object.assign(state.weather, { frontName: 'Puncak Musim', rain: 0.34, target: 0.34, intensity: 0.38, wind: 26, pressure: 978, lightning: 0 });
  placePlayer(state, 2325, 500, -0.35);
  setVitals(state, 72, 55, 61, 74, 84);
  setCrafted(state, ['stoneKnife', 'stoneAxe', 'bambooSpear', 'rattanRod', 'wreckMachete', 'mangroveTrap', 'signalMirror', 'campfire', 'leafShelter', 'rainCatcher', 'dryingRack', 'rescueRaft', 'signalPyre', 'pepesFish', 'coconutSoup']);
  state.stats.isletsVisited = { wreck: true, coconut: true, mangrove: true, marsh: true, basalt: true, sandbar: true };
  state.stats.cooked = 5;
  state.stats.rainCaught = 4;
  state.stats.creaturesBested = { crab: true, mudskipper: true, prawn: true, snake: true, hornet: true };
  state.objective.stage = 4;
  state.objective.text = 'Nyalakan Tugu Suar lalu berangkat — raise the signal pyre and put to sea';
  addStructure(world, 'rescueRaft', 2388, 565, -0.32);
  addStructure(world, 'signalPyre', 2268, 518, 0.12);
  const fire = addStructure(world, 'campfire', 2292, 566, 0.1);
  fire.lit = true;
  fire.fuel = 68;
  moveCreature(world, 'egret', 2208, 465, 0.4, 0);
  moveCreature(world, 'stingray', 2455, 522, -2.8, 0);
  state.rescue.active = true;
  state.rescue.boatX = 2595;
  state.rescue.boatY = 402;
  state.mode = 'ended';
  state.ended = 'rescued';
  state.endReason = 'the perahu crew saw resin smoke through the ninth monsoon';
}
