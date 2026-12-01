import { WORLD_WIDTH, WORLD_HEIGHT } from '../config.js';
import { countStructure } from '../world/archipelago.js';
import { TAU } from '../utils.js';

export function drawMinimap(canvas, state, world) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / WORLD_WIDTH;
  const sy = h / WORLD_HEIGHT;
  ctx.clearRect(0, 0, w, h);

  const water = ctx.createLinearGradient(0, 0, w, h);
  water.addColorStop(0, '#092b3c');
  water.addColorStop(1, '#124f5e');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(218, 211, 157, 0.22)';
  ctx.lineWidth = 2;
  for (const causeway of world.causeways) {
    ctx.beginPath();
    ctx.moveTo(causeway.aIslet.x * sx, causeway.aIslet.y * sy);
    ctx.lineTo(causeway.bIslet.x * sx, causeway.bIslet.y * sy);
    ctx.stroke();
  }

  for (const islet of world.islets) {
    const visited = state.stats.isletsVisited[islet.key];
    ctx.fillStyle = visited ? '#5e9a62' : '#68736a';
    ctx.strokeStyle = visited ? '#c7bd79' : '#788078';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(islet.x * sx, islet.y * sy, islet.rx * sx * 0.82, islet.ry * sy * 0.82, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  for (const creature of world.creatures) {
    if (creature.dead) continue;
    ctx.fillStyle = 'rgba(226, 91, 73, 0.65)';
    ctx.fillRect(creature.x * sx - 1, creature.y * sy - 1, 2, 2);
  }

  for (const structure of world.structures) {
    ctx.fillStyle = structure.type === 'signalPyre' ? '#ffb85d' : structure.type === 'rescueRaft' ? '#e5d48d' : '#d18a53';
    ctx.beginPath();
    ctx.arc(structure.x * sx, structure.y * sy, 2.4, 0, TAU);
    ctx.fill();
  }

  ctx.fillStyle = '#ffe58f';
  ctx.strokeStyle = '#1c2b20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(state.player.x * sx, state.player.y * sy, 3.6, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(234, 217, 164, 0.9)';
  ctx.font = '7px ui-monospace, monospace';
  ctx.fillText(countStructure(world, 'rescueRaft') ? 'RAFT' : 'raft?', 6, h - 7);
}
