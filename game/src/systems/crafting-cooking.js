import { recipeById, MEAL_IDS } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';
import { addStructure, nearestStructure } from '../world/archipelago.js';
import { addInventory, consumeInventory, inventoryCount, addFloater, addParticles } from '../state.js';
import { clamp } from '../utils.js';

export function missingIngredients(state, recipe) {
  return Object.entries(recipe.ingredients)
    .filter(([itemId, count]) => inventoryCount(state, itemId) < count)
    .map(([itemId, count]) => ({ itemId, count, have: inventoryCount(state, itemId) }));
}

export function isUniqueRecipeDone(state, world, recipe) {
  if (recipe.kind === 'tool') return Boolean(state.tools[recipe.id]);
  if (recipe.id === 'rescueRaft' || recipe.id === 'signalPyre') return world.structures.some((structure) => structure.type === recipe.id);
  return false;
}

export function craftingBlockReason(state, world, recipe) {
  if (isUniqueRecipeDone(state, world, recipe)) return 'owned';
  const missing = missingIngredients(state, recipe);
  if (missing.length) return 'ingredients';
  if (recipe.kind === 'meal') {
    const fire = nearestStructure(world, state.player.x, state.player.y, 145, 'campfire');
    if (!fire?.structure?.lit) return 'fire';
  }
  if (recipe.id === 'signalPyre' && inventoryCount(state, 'signalMirror') < 1) return 'mirror';
  return null;
}

export function canCraftRecipe(state, world, recipe) {
  return craftingBlockReason(state, world, recipe) === null;
}

export function craftRecipe(state, world, recipeId) {
  const recipe = recipeById(recipeId);
  if (!recipe || state.mode !== 'play') return false;
  const reason = craftingBlockReason(state, world, recipe);
  if (reason) {
    const message = reason === 'fire' ? 'needs a lit Api Unggun nearby' : reason === 'owned' ? 'already made' : 'missing ingredients';
    addFloater(state, state.player.x, state.player.y - 38, message, '#e69a7f', 13);
    return false;
  }

  for (const [itemId, count] of Object.entries(recipe.ingredients)) {
    consumeInventory(state, itemId, count);
  }

  if (recipe.kind === 'tool') {
    state.tools[recipe.id] = true;
    addInventory(state, recipe.id, 1);
    addFloater(state, state.player.x, state.player.y - 44, `crafted ${recipe.name}`, '#f2d37e', 16);
    addParticles(state, state.player.x, state.player.y, '#d8b75f', 16, 70, 'spark');
  } else if (recipe.kind === 'camp') {
    const p = state.player;
    const x = p.x + Math.cos(p.angle) * 58;
    const y = p.y + Math.sin(p.angle) * 58;
    const structure = addStructure(world, recipe.id, x, y, p.angle);
    structure.builtAt = state.elapsed;
    if (recipe.id === 'campfire') {
      structure.lit = true;
      structure.fuel = 86;
      state.camp.fireLit = true;
    }
    if (recipe.id === 'rescueRaft') state.camp.raftReady = true;
    if (recipe.id === 'signalPyre') state.camp.pyreLit = true;
    addFloater(state, x, y - 34, `built ${recipe.name}`, '#f2d37e', 16);
    addParticles(state, x, y, '#9f7e50', 18, 72, 'chip');
  } else if (recipe.kind === 'meal') {
    addInventory(state, recipe.id, 1);
    state.stats.cooked += 1;
    addFloater(state, state.player.x, state.player.y - 44, `cooked ${recipe.name}`, '#f4b96d', 16);
    addParticles(state, state.player.x, state.player.y, '#ffad56', 14, 52, 'ember');
  }

  if (!state.crafted[recipe.id]) {
    state.crafted[recipe.id] = 1;
    state.stats.craftedCount = Object.keys(state.crafted).length;
  } else {
    state.crafted[recipe.id] += 1;
  }
  state.uiDirty = true;
  state.journalDirty = true;
  return true;
}

export function recipeEffectLine(recipe) {
  const item = ITEMS[recipe.id];
  if (!item?.consume) return recipe.unlock;
  return Object.entries(item.consume).map(([key, value]) => `+${value} ${key}`).join(' · ');
}

export function bestWeaponDamage(state) {
  if (state.tools.wreckMachete) return 29;
  if (state.tools.bambooSpear) return 22;
  if (state.tools.stoneAxe) return 17;
  if (state.tools.stoneKnife) return 13;
  return 8;
}

export function feedFire(state, world) {
  const fire = nearestStructure(world, state.player.x, state.player.y, 78, 'campfire');
  if (!fire) return false;
  if (!consumeInventory(state, 'driftwood', 1)) {
    addFloater(state, state.player.x, state.player.y - 30, 'needs Kayu Apung', '#df927b', 13);
    return true;
  }
  fire.structure.fuel = clamp((fire.structure.fuel ?? 0) + 34, 0, 110);
  fire.structure.lit = true;
  state.camp.fireLit = true;
  addFloater(state, fire.structure.x, fire.structure.y - 32, '+firewood', '#ffbd68', 14);
  return true;
}
