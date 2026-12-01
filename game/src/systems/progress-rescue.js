import { FINAL_DAY } from '../config.js';
import { terrainAt, countStructure } from '../world/archipelago.js';
import { addFloater, cookedMealCount, consumeInventory, inventoryCount } from '../state.js';

export const OBJECTIVES = [
  'Kumpulkan pecahan kapal dan nyalakan api — gather wreckage and light a fire',
  'Jelajahi 3 islet dan dirikan pondok — explore 3 islets and build shelter',
  'Masak 2 makanan panas dan tadah air — cook 2 hot meals and catch rain',
  'Buat Sampan Rakit di Gosong Tulang — build the rescue raft',
  'Nyalakan Tugu Suar lalu berangkat — raise the signal pyre and put to sea',
];

export function updateProgressAndDiscovery(state, world) {
  const ground = terrainAt(world, state.player.x, state.player.y, state.tide);
  if (ground.islet && ground.metric < 1.08 && ground.terrain !== 'deep') {
    if (!state.stats.isletsVisited[ground.islet.key]) {
      state.stats.isletsVisited[ground.islet.key] = true;
      addFloater(state, state.player.x, state.player.y - 52, `${ground.islet.name} · ${ground.islet.english}`, '#f2d37e', 17);
      state.journalDirty = true;
    }
  }

  const stage = objectiveStage(state, world);
  if (stage !== state.objective.stage) {
    state.objective.stage = stage;
    state.objective.text = OBJECTIVES[stage] ?? OBJECTIVES[OBJECTIVES.length - 1];
    state.uiDirty = true;
    state.journalDirty = true;
  }

  if (state.mode === 'play' && state.day > FINAL_DAY) {
    state.mode = 'ended';
    state.ended = 'collapsed';
    state.endReason = 'the ninth monsoon closed the sea lane before rescue';
  }
}

export function objectiveStage(state, world) {
  const isletCount = Object.keys(state.stats.isletsVisited).length;
  const raft = countStructure(world, 'rescueRaft') > 0;
  const pyre = countStructure(world, 'signalPyre') > 0;
  if (!state.camp.fireLit && countStructure(world, 'campfire') === 0) return 0;
  if (isletCount < 3 || !state.camp.shelterBuilt) return 1;
  if (state.stats.cooked < 2 || state.stats.rainCaught < 1) return 2;
  if (!raft) return 3;
  return pyre ? 4 : 4;
}

export function rescueReady(state, world) {
  return countStructure(world, 'rescueRaft') > 0 && countStructure(world, 'signalPyre') > 0;
}

export function tryEmbarkRescue(state, world, raft) {
  if (!rescueReady(state, world)) {
    addFloater(state, raft.x, raft.y - 44, 'raft needs Tugu Suar smoke', '#e69a7f', 14);
    return false;
  }
  const meals = cookedMealCount(state);
  const water = inventoryCount(state, 'cleanWater');
  if (meals < 2 || water < 2) {
    addFloater(state, raft.x, raft.y - 44, `provisions: ${meals}/2 meals · ${water}/2 water`, '#e9b47f', 14);
    return false;
  }

  consumeInventory(state, 'cleanWater', 2);
  let remainingMeals = 2;
  for (const id of ['pepesFish', 'grilledPrawn', 'coconutSoup', 'roastTaro', 'crabSatay']) {
    while (remainingMeals > 0 && inventoryCount(state, id) > 0) {
      consumeInventory(state, id, 1);
      remainingMeals -= 1;
    }
  }
  state.rescue.active = true;
  state.rescue.boatX = raft.x + 260;
  state.rescue.boatY = raft.y - 160;
  state.mode = 'ended';
  state.ended = 'rescued';
  state.endReason = 'the perahu crew saw resin smoke through the ninth monsoon';
  state.uiDirty = true;
  return true;
}

export function completionStats(state, world) {
  return {
    islets: Object.keys(state.stats.isletsVisited).length,
    recipes: Object.keys(state.crafted).length,
    creatures: Object.keys(state.stats.creaturesBested).length,
    day: Math.min(state.day, FINAL_DAY),
    raft: countStructure(world, 'rescueRaft') > 0,
  };
}
