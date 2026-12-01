import { RECIPES } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';
import { craftRecipe, craftingBlockReason, missingIngredients, recipeEffectLine, isUniqueRecipeDone } from '../systems/crafting-cooking.js';
import { inventoryCount } from '../state.js';
import { escapeHtml } from '../utils.js';
import { iconSvg } from './icons.js';

export function initCraftBook(state, world) {
  document.getElementById('craft-close')?.addEventListener('click', () => {
    state.craftOpen = false;
    state.uiDirty = true;
  });
  for (const button of document.querySelectorAll('.craft-tabs button')) {
    button.addEventListener('click', () => {
      state.craftTab = button.dataset.tab;
      for (const other of document.querySelectorAll('.craft-tabs button')) other.classList.toggle('active', other === button);
      state.uiDirty = true;
    });
  }
  document.getElementById('craft-list')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-craft]');
    if (!button || button.disabled) return;
    if (craftRecipe(state, world, button.dataset.craft)) state.uiDirty = true;
  });
}

export function updateCraftBook(state, world) {
  const list = document.getElementById('craft-list');
  if (!list) return;
  const done = Object.keys(state.crafted).length;
  const count = document.getElementById('craft-count');
  if (count) count.textContent = `${done}/18 prepared`;
  for (const button of document.querySelectorAll('.craft-tabs button')) {
    button.classList.toggle('active', button.dataset.tab === state.craftTab);
  }
  if (!state.craftOpen && !state.shot) return;
  if (!state.uiDirty && list.childElementCount > 0) return;

  const scrollTop = list.scrollTop;
  const recipes = RECIPES.filter((recipe) => state.craftTab === 'all' || recipe.kind === state.craftTab);
  list.innerHTML = recipes.map((recipe) => recipeCard(state, world, recipe)).join('');
  list.scrollTop = scrollTop;
  state.uiDirty = false;
}

function recipeCard(state, world, recipe) {
  const item = ITEMS[recipe.id];
  const reason = craftingBlockReason(state, world, recipe);
  const canMake = reason === null;
  const owned = isUniqueRecipeDone(state, world, recipe);
  const missing = new Set(missingIngredients(state, recipe).map((entry) => entry.itemId));
  const ingredients = Object.entries(recipe.ingredients).map(([itemId, count]) => ingredientChip(state, itemId, count, missing.has(itemId))).join('');
  const button = owned
    ? '<span class="owned-mark">OWNED ×1</span>'
    : `<button class="recipe-action" type="button" data-craft="${recipe.id}" ${canMake ? '' : 'disabled'}>${recipe.verb}</button>`;
  const cls = `recipe-card${canMake ? ' can-make' : ''}${owned ? ' owned' : ''}`;
  return `<article class="${cls}">
    <div class="recipe-main">
      <div class="recipe-icon">${iconSvg(item?.icon)}</div>
      <div>
        <h3 class="recipe-name">${String(recipe.no).padStart(2, '0')} · ${escapeHtml(recipe.name)}<span class="recipe-kind">${recipe.kind}${recipe.kind === 'meal' ? ' · fire' : ''}</span></h3>
        <p class="recipe-desc">${escapeHtml(recipe.summary)} <span>· ${escapeHtml(recipeEffectLine(recipe))}</span></p>
      </div>
      ${button}
    </div>
    <div class="ingredients">${ingredients}</div>
  </article>`;
}

function ingredientChip(state, itemId, needed, missing) {
  const item = ITEMS[itemId];
  const have = inventoryCount(state, itemId);
  return `<span class="ingredient-chip${missing ? ' missing' : ''}" title="${escapeHtml(item?.name ?? itemId)}">${iconSvg(item?.icon)}${item?.short ?? itemId} ${have}/${needed}</span>`;
}
