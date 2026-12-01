import { ISLETS } from '../data/islets.js';
import { CREATURES, CREATURE_IDS_12 } from '../data/creatures.js';
import { OBJECTIVES } from '../systems/progress-rescue.js';
import { escapeHtml } from '../utils.js';
import { iconSvg } from './icons.js';

export function initJournal(state) {
  document.getElementById('journal-close')?.addEventListener('click', () => {
    state.journalOpen = false;
    state.uiDirty = true;
  });
}

export function updateJournal(state) {
  const body = document.getElementById('journal-body');
  if (!body) return;
  if ((!state.journalOpen && !state.shot) || !state.journalDirty) return;
  body.innerHTML = [
    renderObjectives(state),
    renderIslets(state),
    renderCreatures(state),
    renderControls(),
  ].join('');
  state.journalDirty = false;
}

function renderObjectives(state) {
  const rows = OBJECTIVES.map((text, index) => {
    const done = index < state.objective.stage;
    const active = index === state.objective.stage;
    return `<div class="journal-note"><b>${done ? '✓' : active ? '→' : '·'} Haluan ${index + 1}</b><span>${escapeHtml(text)}</span></div>`;
  }).join('');
  return `<h3>Haluan — the way through</h3><div class="journal-grid">${rows}</div>`;
}

function renderIslets(state) {
  const rows = ISLETS.map((islet) => {
    const seen = state.stats.isletsVisited[islet.key];
    return `<div class="journal-note"><b>${seen ? '●' : '○'} ${escapeHtml(islet.name)}</b><span>${escapeHtml(islet.english)} — ${escapeHtml(islet.description)}</span></div>`;
  }).join('');
  return `<h3>Enam islet — six islets</h3><div class="journal-grid">${rows}</div>`;
}

function renderCreatures(state) {
  const rows = CREATURE_IDS_12.map((id) => {
    const creature = CREATURES[id];
    const seen = state.stats.creaturesSeen[id];
    const bested = state.stats.creaturesBested[id];
    const threat = creature.damage >= 12 ? 'deadly' : creature.damage > 0 ? 'danger' : 'wary';
    return `<div class="creature-row">${iconSvg('creature')}<div><b>${escapeHtml(creature.name)}</b><br><span>${escapeHtml(creature.english)} · ${escapeHtml(creature.tell)}</span></div><em>${bested ? 'bested' : seen ? threat : 'unmet'}</em></div>`;
  }).join('');
  return `<h3>Dua belas binatang — twelve creatures</h3>${rows}`;
}

function renderControls() {
  return `<h3>Kendali — controls</h3>
    <div class="journal-grid">
      <div class="journal-note"><b>WASD / arrows</b><span>move through mud, shallows and deep water</span></div>
      <div class="journal-note"><b>Shift</b><span>sprint on dry land, spending stamina</span></div>
      <div class="journal-note"><b>LMB</b><span>strike a creature or harvest the aimed node</span></div>
      <div class="journal-note"><b>E</b><span>gather, feed fire, collect rain, rest or embark</span></div>
      <div class="journal-note"><b>C / J</b><span>recipe book / expedition journal</span></div>
      <div class="journal-note"><b>1–0, F</b><span>select food or drink, then consume it</span></div>
    </div>`;
}
