import { CREATURES } from '../data/creatures.js';
import { distance, TAU } from '../utils.js';

export function drawCreatures(ctx, state, world) {
  const sorted = world.creatures.filter((c) => !c.dead).sort((a, b) => a.y - b.y);
  for (const creature of sorted) {
    if (!isOnScreen(state, creature.x, creature.y, 110)) continue;
    const def = CREATURES[creature.species];
    if (creature.telegraph > 0) drawTelegraph(ctx, creature, def);
    ctx.save();
    ctx.translate(creature.x, creature.y);
    ctx.rotate(creature.angle);
    if (creature.hitFlash > 0) {
      ctx.shadowColor = '#ff6b58';
      ctx.shadowBlur = 18;
    }
    drawSpecies(ctx, creature, def, state.time);
    ctx.restore();
    const playerDistance = distance(state.player.x, state.player.y, creature.x, creature.y);
    const importantThreat = state.shot && def.damage >= 10 && playerDistance < 230;
    if (playerDistance < 108 || creature.telegraph > 0.04 || importantThreat) drawCreatureLabel(ctx, creature, def);
  }
}

function isOnScreen(state, x, y, margin) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return x > state.camera.x - w / 2 - margin && x < state.camera.x + w / 2 + margin
    && y > state.camera.y - h / 2 - margin && y < state.camera.y + h / 2 + margin;
}

function drawTelegraph(ctx, creature, def) {
  ctx.save();
  ctx.translate(creature.x, creature.y);
  ctx.rotate(creature.angle);
  const t = creature.telegraph;
  const length = 42 + def.size * 2.2;
  ctx.globalAlpha = 0.2 + t * 0.48;
  ctx.fillStyle = '#e95043';
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(length, -15 - def.size * 0.2);
  ctx.lineTo(length, 15 + def.size * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.5 + t * 0.4;
  ctx.strokeStyle = '#ffb09b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, def.size + 9 + t * 8, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawSpecies(ctx, creature, def, time) {
  switch (creature.species) {
    case 'boar': return drawBoar(ctx, creature, time);
    case 'crocodile': return drawCrocodile(ctx, creature, time);
    case 'monitor': return drawMonitor(ctx, creature, time);
    case 'crab': return drawCrab(ctx, creature, time);
    case 'prawn': return drawPrawn(ctx, creature, time);
    case 'mudskipper': return drawMudskipper(ctx, creature, time);
    case 'egret': return drawEgret(ctx, creature, time);
    case 'hornet': return drawHornet(ctx, creature, time);
    case 'snake': return drawSnake(ctx, creature, time);
    case 'hermit': return drawHermit(ctx, creature, time);
    case 'stingray': return drawStingray(ctx, creature, time);
    case 'owl': return drawOwl(ctx, creature, time);
    default: return drawCrab(ctx, creature, time);
  }
}

function bodyShadow(ctx, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 7, w, h, 0, 0, TAU);
  ctx.fill();
}

function drawBoar(ctx, creature, time) {
  bodyShadow(ctx, 27, 10);
  const leg = Math.sin(time * 8 + creature.id) * 3;
  ctx.strokeStyle = '#2f211c';
  ctx.lineWidth = 4;
  for (const [x, y] of [[-9, -9], [8, -9], [-9, 9], [8, 9]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + leg * 0.3, y + (y > 0 ? 9 : -9));
    ctx.stroke();
  }
  ctx.fillStyle = '#5b3c31';
  ctx.strokeStyle = '#2d211d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 24, 15, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6c4737';
  ctx.beginPath();
  ctx.ellipse(19, 0, 13, 10, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ded6bd';
  ctx.beginPath();
  ctx.moveTo(27, -6);
  ctx.quadraticCurveTo(35, -10, 30, 0);
  ctx.moveTo(27, 6);
  ctx.quadraticCurveTo(35, 10, 30, 0);
  ctx.fill();
  ctx.fillStyle = '#171313';
  ctx.beginPath();
  ctx.arc(23, -4, 2, 0, TAU);
  ctx.arc(23, 4, 2, 0, TAU);
  ctx.fill();
}

function drawCrocodile(ctx, creature, time) {
  bodyShadow(ctx, 47, 11);
  ctx.fillStyle = '#375d42';
  ctx.strokeStyle = '#1d3529';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(-24, -9);
  ctx.lineTo(18, -12);
  ctx.lineTo(44, -5);
  ctx.lineTo(50, 0);
  ctx.lineTo(44, 5);
  ctx.lineTo(18, 12);
  ctx.lineTo(-24, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#263f31';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-26 + i * 8, -8);
    ctx.lineTo(-21 + i * 8, -16);
    ctx.lineTo(-16 + i * 8, -8);
    ctx.fill();
  }
  ctx.fillStyle = '#d5c76b';
  ctx.beginPath();
  ctx.arc(34, -5, 2.6, 0, TAU);
  ctx.arc(34, 5, 2.6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(194,231,211,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.quadraticCurveTo(-30, Math.sin(time * 4) * 5, 2, 0);
  ctx.stroke();
}

function drawMonitor(ctx, creature, time) {
  bodyShadow(ctx, 31, 8);
  ctx.fillStyle = '#4f513b';
  ctx.strokeStyle = '#292d22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 27, 9, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.quadraticCurveTo(-48, Math.sin(time * 4) * 8, -60, 0);
  ctx.stroke();
  ctx.fillStyle = '#65704b';
  ctx.beginPath();
  ctx.ellipse(23, 0, 11, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d1bc61';
  for (let i = 0; i < 6; i++) ctx.fillRect(-18 + i * 7, -2, 2, 2);
}

function drawCrab(ctx, creature, time) {
  bodyShadow(ctx, 16, 6);
  ctx.strokeStyle = '#813f32';
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-3 + i * 4, side * 7);
      ctx.lineTo(-8 + i * 5, side * (13 + i));
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#bd5d43';
  ctx.strokeStyle = '#673126';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 9, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d9785a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(14, side * 8, 6, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#18110f';
  ctx.beginPath();
  ctx.arc(7, -3, 1.7, 0, TAU);
  ctx.arc(7, 3, 1.7, 0, TAU);
  ctx.fill();
}

function drawPrawn(ctx, creature, time) {
  ctx.strokeStyle = '#dc9274';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 9, -0.8, 2.1);
  ctx.stroke();
  ctx.strokeStyle = '#f0b392';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-3 + i * 3, i - 3);
    ctx.lineTo(-7 + i * 3, i + 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#211413';
  ctx.beginPath();
  ctx.arc(8, -5, 1.5, 0, TAU);
  ctx.fill();
}

function drawMudskipper(ctx, creature, time) {
  bodyShadow(ctx, 14, 5);
  ctx.fillStyle = '#6e9da1';
  ctx.strokeStyle = '#35565a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#87b8b4';
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-20, -6);
  ctx.lineTo(-18, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101c1d';
  ctx.beginPath();
  ctx.arc(7, -3, 2, 0, TAU);
  ctx.arc(7, 3, 2, 0, TAU);
  ctx.fill();
}

function drawEgret(ctx, creature, time) {
  bodyShadow(ctx, 17, 6);
  ctx.strokeStyle = '#3c3429';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 7);
  ctx.lineTo(-5, 18);
  ctx.moveTo(4, 7);
  ctx.lineTo(7, 18);
  ctx.stroke();
  ctx.fillStyle = '#ece7d6';
  ctx.strokeStyle = '#b9b39d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  const wing = Math.sin(time * 5 + creature.id) * 3;
  ctx.fillStyle = '#f8f2df';
  ctx.beginPath();
  ctx.ellipse(-5, -2, 15, 5 + wing * 0.2, -0.3, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#cfb35a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();
}

function drawHornet(ctx, creature, time) {
  for (let i = 0; i < 5; i++) {
    const a = time * 5 + i * TAU / 5;
    const x = Math.cos(a) * (9 + i % 2 * 5);
    const y = Math.sin(a) * (7 + i % 2 * 4);
    ctx.fillStyle = 'rgba(238, 226, 153, 0.48)';
    ctx.beginPath();
    ctx.ellipse(x - 2, y - 2, 5, 2, a, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d8a33c';
    ctx.strokeStyle = '#392916';
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 3, a, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#3b2817';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, TAU);
  ctx.fill();
}

function drawSnake(ctx, creature, time) {
  ctx.strokeStyle = '#4f6d31';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  for (let i = 0; i < 5; i++) {
    ctx.quadraticCurveTo(-20 + i * 10, (i % 2 ? -9 : 9), -14 + i * 10, 0);
  }
  ctx.stroke();
  ctx.strokeStyle = '#78944a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -1);
  ctx.lineTo(20, -1);
  ctx.stroke();
  ctx.fillStyle = '#4f6d31';
  ctx.beginPath();
  ctx.ellipse(26, 0, 9, 6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e7c85b';
  ctx.beginPath();
  ctx.arc(29, -2, 1.6, 0, TAU);
  ctx.arc(29, 2, 1.6, 0, TAU);
  ctx.fill();
}

function drawHermit(ctx, creature, time) {
  bodyShadow(ctx, 12, 5);
  ctx.fillStyle = '#ba9361';
  ctx.strokeStyle = '#5c4731';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#e0c28a';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0.4, TAU * 0.92);
  ctx.stroke();
  ctx.fillStyle = '#8b4f3d';
  ctx.beginPath();
  ctx.ellipse(10, 2, 6, 4, 0, 0, TAU);
  ctx.fill();
}

function drawStingray(ctx, creature, time) {
  ctx.fillStyle = 'rgba(104,125,120,0.92)';
  ctx.strokeStyle = '#405451';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.quadraticCurveTo(4, -20, -24, -5);
  ctx.quadraticCurveTo(-6, 0, -24, 5);
  ctx.quadraticCurveTo(4, 20, 25, 0);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#405451';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-48, Math.sin(time * 2) * 5);
  ctx.stroke();
  ctx.fillStyle = '#101817';
  ctx.beginPath();
  ctx.arc(7, -4, 1.7, 0, TAU);
  ctx.arc(7, 4, 1.7, 0, TAU);
  ctx.fill();
}

function drawOwl(ctx, creature, time) {
  bodyShadow(ctx, 15, 6);
  ctx.fillStyle = '#8c7452';
  ctx.strokeStyle = '#3e3328';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 15, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a78c63';
  ctx.beginPath();
  ctx.ellipse(-4, 2, 5, 10, -0.2, 0, TAU);
  ctx.ellipse(4, 2, 5, 10, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f0c851';
  ctx.beginPath();
  ctx.arc(5, -5, 3, 0, TAU);
  ctx.arc(5, 5, 3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#16110e';
  ctx.beginPath();
  ctx.arc(5.5, -5, 1.4, 0, TAU);
  ctx.arc(5.5, 5, 1.4, 0, TAU);
  ctx.fill();
}

function drawCreatureLabel(ctx, creature, def) {
  ctx.save();
  ctx.font = '800 11px "Avenir Next", sans-serif';
  const width = ctx.measureText(def.name).width + 17;
  const x = creature.x;
  const y = creature.y - def.size - 28;
  ctx.fillStyle = 'rgba(3, 24, 28, 0.78)';
  ctx.strokeStyle = def.damage > 8 ? 'rgba(232, 100, 77, 0.55)' : 'rgba(224, 194, 113, 0.34)';
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 13, width, 19, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = def.damage > 8 ? '#f0a08c' : '#ead9a4';
  ctx.textAlign = 'center';
  ctx.fillText(def.name, x, y + 1);
  ctx.restore();
}
