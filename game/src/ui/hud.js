import { HOTBAR_ORDER, ITEMS } from '../data/items.js';
import { RECIPES } from '../data/recipes.js';
import { CREATURE_IDS_12 } from '../data/creatures.js';
import { WORLD_WIDTH, WORLD_HEIGHT, FINAL_DAY } from '../config.js';
import { circleArcPath, clamp, formatClock } from '../utils.js';
import { tideWord } from '../systems/time-weather.js';
import { completionStats } from '../systems/progress-rescue.js';
import { terrainAt, countStructure } from '../world/archipelago.js';
import { drawMinimap } from '../render/minimap-renderer.js';
import { iconSvg } from './icons.js';

const meterIds = ['health', 'hunger', 'hydration', 'warmth', 'stamina'];
const playerKeys = { health: 'hp', hunger: 'hunger', hydration: 'hydration', warmth: 'warmth', stamina: 'stamina' };

export function updateHud(state, world) {
  setText('hud-day', String(Math.min(state.day, FINAL_DAY)));
  setText('hud-day-label', `Day ${Math.min(state.day, FINAL_DAY)}`);
  setText('hud-clock', formatClock(state.clock01));
  const arc = document.getElementById('day-sun-arc');
  if (arc) arc.setAttribute('d', circleArcPath(32, 32, 27, ((state.day - 1) + state.clock01) / FINAL_DAY));

  const ground = terrainAt(world, state.player.x, state.player.y, state.tide);
  setText('hud-islet', ground.islet?.name ?? 'open water');

  for (const meter of meterIds) {
    const value = clamp(state.player[playerKeys[meter]] ?? 0, 0, 100);
    const fill = document.getElementById(`meter-${meter}`);
    const number = document.getElementById(`meter-${meter}-n`);
    if (fill) fill.style.width = `${value}%`;
    if (number) number.textContent = String(Math.round(value));
  }

  setText('objective-text', state.objective.text);
  updateObjectivePips(state);
  updateWeatherCard(state);
  updatePrompt(state);
  updateMinimap(state, world);
  if (state.hotbarDirty) updateHotbar(state);
}

function updateObjectivePips(state) {
  const holder = document.getElementById('objective-pips');
  if (!holder) return;
  const html = Array.from({ length: 5 }, (_, i) => `<i class="${i <= state.objective.stage ? 'done' : ''}"></i>`).join('');
  if (holder.innerHTML !== html) holder.innerHTML = html;
}

function updateWeatherCard(state) {
  setText('weather-name', state.weather.frontName);
  setText('weather-pressure', `${state.weather.pressure} hPa`);
  setText('weather-wind', `${state.weather.wind} kn`);
  setText('weather-tide-label', tideWord(state));
  const rain = document.getElementById('weather-rain');
  if (rain) rain.style.width = `${Math.round(state.weather.rain * 100)}%`;
  const tide = document.getElementById('weather-tide');
  if (tide) tide.style.width = `${Math.round((state.tide + 1) * 50)}%`;

  const isletCount = Object.keys(state.stats.isletsVisited).length;
  const recipes = Object.keys(state.crafted).length;
  const creatures = Object.keys(state.stats.creaturesBested).length;
  setText('chip-islets', `${isletCount}/6 islets`);
  setText('chip-recipes', `${recipes}/18 recipes`);
  setText('chip-creatures', `${creatures}/12 bested`);
  setText('map-islet-count', `${isletCount}/6 islets`);
}

function updatePrompt(state) {
  const prompt = document.getElementById('prompt');
  if (prompt && prompt.textContent !== state.prompt) prompt.textContent = state.prompt;
}

function updateMinimap(state, world) {
  const canvas = document.getElementById('minimap');
  if (!canvas) return;
  drawMinimap(canvas, state, world);
  const raft = countStructure(world, 'rescueRaft') > 0;
  const pyre = countStructure(world, 'signalPyre') > 0;
  setText('map-raft-state', raft ? (pyre ? 'smoke ready' : 'raft ready') : 'raft missing');
}

export function hotbarItems(state) {
  const owned = Object.keys(state.inventory).filter((id) => state.inventory[id] > 0);
  const ordered = HOTBAR_ORDER.filter((id) => owned.includes(id));
  const extras = owned.filter((id) => !HOTBAR_ORDER.includes(id));
  return [...ordered, ...extras].slice(0, 10);
}

function updateHotbar(state) {
  const bar = document.getElementById('hotbar');
  if (!bar) return;
  const items = hotbarItems(state);
  const cells = [];
  for (let i = 0; i < 10; i++) {
    const itemId = items[i];
    if (!itemId) {
      cells.push(`<div class="slot slot-empty"><small>${i === 9 ? 0 : i + 1}</small><span>empty</span></div>`);
      continue;
    }
    const item = ITEMS[itemId];
    const selected = state.selectedSlot === i ? ' selected' : '';
    cells.push(`<div class="slot${selected}" title="${item.name} — ${item.english}"><small>${i === 9 ? 0 : i + 1}</small><div class="slot-icon">${iconSvg(item.icon)}</div><b>${state.inventory[itemId]}</b><span>${item.short}</span></div>`);
  }
  const html = cells.join('');
  if (bar.innerHTML !== html) bar.innerHTML = html;
  state.hotbarDirty = false;
}

export function updateScreenPanels(state, world) {
  const craft = document.getElementById('craft-panel');
  if (craft) craft.classList.toggle('closed', !state.craftOpen);
  const journal = document.getElementById('journal-panel');
  if (journal) journal.classList.toggle('closed', !state.journalOpen);
  const title = document.getElementById('title-screen');
  if (title) title.classList.toggle('hidden', state.mode !== 'title');
  updateEndPanel(state, world);
}

function updateEndPanel(state, world) {
  const end = document.getElementById('end-screen');
  if (!end) return;
  end.classList.toggle('hidden', state.mode !== 'ended');
  if (state.mode !== 'ended') return;
  const rescued = state.ended === 'rescued';
  setText('end-kicker', rescued ? 'RESCUED AT FIRST LIGHT' : 'COLLAPSE IN THE MONSOON');
  setText('end-title', rescued ? 'The signal smoke answered.' : 'The tide keeps the islands.');
  setText('end-copy', rescued ? 'A perahu rescue crew crosses Gosong Tulang while damar smoke still hangs in the rain.' : `Raka falls to ${state.endReason}. The archipelago remains indifferent, bright and dangerous.`);
  const stats = completionStats(state, world);
  const holder = document.getElementById('end-stats');
  if (holder) {
    holder.innerHTML = [
      `<div><b>${stats.day}/9</b><span>days</span></div>`,
      `<div><b>${stats.islets}/6</b><span>islets</span></div>`,
      `<div><b>${stats.recipes}/${RECIPES.length}</b><span>recipes</span></div>`,
      `<div><b>${stats.creatures}/${CREATURE_IDS_12.length}</b><span>creatures</span></div>`,
    ].join('');
  }
}

function setText(id, text) {
  const element = document.getElementById(id);
  if (element && element.textContent !== text) element.textContent = text;
}

export function setStatusLine(text) {
  const status = document.getElementById('status');
  if (status && status.textContent !== text) status.textContent = text;
}
