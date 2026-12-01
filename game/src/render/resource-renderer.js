import { NODE_TYPES } from '../data/forage.js';
import { distance, TAU } from '../utils.js';

export function drawResourceNodes(ctx, state, world) {
  const p = state.player;
  let nearest = null;
  let nearestDistance = 125;
  for (const node of world.resources) {
    if (!isOnScreen(state, node.x, node.y, 80) || node.amount <= 0) continue;
    const d = distance(p.x, p.y, node.x, node.y);
    if (d < nearestDistance) {
      nearestDistance = d;
      nearest = node;
    }
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.globalAlpha = node.amount > 0 ? 1 : 0.25;
    drawNodeShape(ctx, node, state.time, d < 125);
    ctx.restore();
  }
  if (nearest) drawNodeLabel(ctx, nearest);
}

function isOnScreen(state, x, y, margin) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return x > state.camera.x - w / 2 - margin && x < state.camera.x + w / 2 + margin
    && y > state.camera.y - h / 2 - margin && y < state.camera.y + h / 2 + margin;
}

function drawNodeShape(ctx, node, time, near) {
  const bob = Math.sin(time * 2.1 + node.wobble) * 1.4;
  switch (node.type) {
    case 'driftwood': return drawDriftwood(ctx, bob);
    case 'palmFrond': return drawPalmFrond(ctx, bob);
    case 'stone': return drawStone(ctx, bob);
    case 'bamboo': return drawBamboo(ctx, bob);
    case 'reedFiber': return drawReedFiber(ctx, bob);
    case 'rattan': return drawRattan(ctx, bob);
    case 'scrap': return drawScrap(ctx, bob);
    case 'resin': return drawResin(ctx, bob, time);
    case 'coconut': return drawCoconut(ctx, bob);
    case 'taro': return drawTaro(ctx, bob);
    case 'shellfish': return drawShellfish(ctx, bob);
    case 'fishShoal': return drawFishShoal(ctx, bob, time);
    case 'prawnPool': return drawPrawnPool(ctx, bob, time);
    case 'crabBurrow': return drawCrabBurrow(ctx, bob);
    default: return drawStone(ctx, bob);
  }
}

function drawShadow(ctx, w = 22, h = 8) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 8, w, h, 0, 0, TAU);
  ctx.fill();
}

function drawDriftwood(ctx, bob) {
  drawShadow(ctx, 28, 8);
  ctx.rotate(-0.25);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i ? '#8f623d' : '#6f4a31';
    ctx.strokeStyle = '#3e2c22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-24, -4 + i * 8 + bob * 0.2, 48 - i * 9, 7, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#c2a374';
  ctx.fillRect(-18, -2, 8, 2);
}

function drawPalmFrond(ctx, bob) {
  drawShadow(ctx, 20, 6);
  ctx.strokeStyle = '#4e984f';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(i * 8, -4 + bob, i * 13, -20 - Math.abs(i) * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7bb65e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -24);
  ctx.stroke();
}

function drawStone(ctx, bob) {
  drawShadow(ctx, 22, 8);
  const stones = [[-10, 0, 10], [3, -4 + bob * 0.1, 12], [13, 3, 8]];
  for (const [x, y, r] of stones) {
    ctx.fillStyle = '#8e9285';
    ctx.strokeStyle = '#4c5854';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.7, 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(230,225,184,0.28)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.22, y - r * 0.22, r * 0.32, r * 0.15, -0.4, 0, TAU);
    ctx.fill();
  }
}

function drawBamboo(ctx, bob) {
  drawShadow(ctx, 18, 7);
  ctx.strokeStyle = '#6da648';
  ctx.lineWidth = 5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8, 10);
    ctx.quadraticCurveTo(i * 8 + 3, -10 + bob * 0.2, i * 10 + 1, -31);
    ctx.stroke();
    ctx.strokeStyle = '#9ac869';
    ctx.lineWidth = 1.4;
    for (let n = 0; n < 3; n++) {
      ctx.beginPath();
      ctx.moveTo(i * 8 - 3, 2 - n * 10);
      ctx.lineTo(i * 8 + 5, 1 - n * 10);
      ctx.stroke();
    }
    ctx.strokeStyle = '#6da648';
    ctx.lineWidth = 5;
  }
}

function drawReedFiber(ctx, bob) {
  drawShadow(ctx, 15, 5);
  for (let i = -2; i <= 2; i++) {
    ctx.strokeStyle = i % 2 ? '#bca85d' : '#d0ba70';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(i * 4, 8);
    ctx.quadraticCurveTo(i * 5 + bob * 0.2, -8, i * 7, -20 - Math.abs(i));
    ctx.stroke();
  }
}

function drawRattan(ctx, bob) {
  drawShadow(ctx, 20, 6);
  ctx.strokeStyle = '#9d7a42';
  ctx.lineWidth = 3;
  for (let r = 5; r < 19; r += 5) {
    ctx.beginPath();
    ctx.ellipse(0, bob * 0.1, r, r * 0.55, 0.35, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c09b58';
  ctx.beginPath();
  ctx.moveTo(8, -5);
  ctx.quadraticCurveTo(24, -18, 30, -5);
  ctx.stroke();
}

function drawScrap(ctx, bob) {
  drawShadow(ctx, 23, 7);
  ctx.rotate(0.18);
  ctx.fillStyle = '#687e83';
  ctx.strokeStyle = '#2f4448';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-20, 4 + bob * 0.1);
  ctx.lineTo(-4, -11);
  ctx.lineTo(21, -5);
  ctx.lineTo(13, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#a6c0ba';
  ctx.beginPath();
  ctx.moveTo(-9, -2);
  ctx.lineTo(11, 1);
  ctx.stroke();
}

function drawResin(ctx, bob, time) {
  drawShadow(ctx, 16, 6);
  ctx.fillStyle = '#5c432e';
  ctx.fillRect(-5, -18, 10, 27);
  const pulse = 0.5 + Math.sin(time * 3) * 0.12;
  ctx.fillStyle = `rgba(231, 157, 52, ${pulse})`;
  ctx.beginPath();
  ctx.ellipse(1, -11 + bob * 0.2, 6, 10, 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f4c66f';
  ctx.beginPath();
  ctx.ellipse(0, -15, 2, 4, 0, 0, TAU);
  ctx.fill();
}

function drawCoconut(ctx, bob) {
  drawShadow(ctx, 17, 6);
  ctx.fillStyle = '#66783d';
  ctx.strokeStyle = '#3f4a2d';
  for (const [x, y] of [[-7, 0], [6, -3 + bob * 0.1], [2, 7]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 9, 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#9aa75b';
  ctx.beginPath();
  ctx.ellipse(-8, -3, 2, 3, 0, 0, TAU);
  ctx.fill();
}

function drawTaro(ctx, bob) {
  drawShadow(ctx, 19, 6);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + 0.4;
    ctx.fillStyle = i % 2 ? '#5f8d4c' : '#77a558';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 4 - 5 + bob * 0.1, 11, 6, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#8f6a49';
  ctx.beginPath();
  ctx.ellipse(0, 7, 8, 5, 0, 0, TAU);
  ctx.fill();
}

function drawShellfish(ctx, bob) {
  drawShadow(ctx, 19, 5);
  for (let i = 0; i < 4; i++) {
    const x = -11 + i * 7;
    ctx.fillStyle = i % 2 ? '#d1c69b' : '#b6aa83';
    ctx.strokeStyle = '#796f55';
    ctx.beginPath();
    ctx.ellipse(x, bob * 0.1 + (i % 2) * 4, 6, 4, i * 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}

function drawFishShoal(ctx, bob, time) {
  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.strokeStyle = '#9fe0dc';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 18 + i * 7 + Math.sin(time * 2 + i) * 2, 7 + i * 3, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = '#7cc6c6';
  for (let i = 0; i < 3; i++) {
    const a = time * 1.4 + i * 2.1;
    const x = Math.cos(a) * 13;
    const y = Math.sin(a) * 5 + bob * 0.1;
    ctx.beginPath();
    ctx.ellipse(x, y, 5, 2, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawPrawnPool(ctx, bob, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(37, 99, 94, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 12, 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b98569';
  for (let i = 0; i < 3; i++) {
    const a = -0.8 + i * 0.75 + Math.sin(time + i) * 0.08;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 8, Math.sin(a) * 4 + bob * 0.1, 5, a, a + 2.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrabBurrow(ctx, bob) {
  drawShadow(ctx, 17, 6);
  ctx.fillStyle = '#594431';
  ctx.beginPath();
  ctx.ellipse(0, 3 + bob * 0.1, 15, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1f1b16';
  ctx.beginPath();
  ctx.ellipse(0, 1, 8, 4, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c96a4e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-15, -8);
  ctx.moveTo(8, -2);
  ctx.lineTo(15, -8);
  ctx.stroke();
}

function drawNodeLabel(ctx, node) {
  const def = NODE_TYPES[node.type];
  ctx.save();
  ctx.translate(node.x, node.y);
  ctx.font = '700 10px "Avenir Next", sans-serif';
  const width = ctx.measureText(def.label).width + 16;
  ctx.fillStyle = 'rgba(3, 24, 28, 0.78)';
  ctx.strokeStyle = 'rgba(224, 194, 113, 0.38)';
  ctx.beginPath();
  ctx.roundRect(-width / 2, -48, width, 19, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ead9a4';
  ctx.textAlign = 'center';
  ctx.fillText(def.label, 0, -35);
  ctx.restore();
}
