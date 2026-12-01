import { WORLD_WIDTH, WORLD_HEIGHT } from '../config.js';
import { randomPointOnIslet, traceIsletPath } from '../world/archipelago.js';
import { colorWithAlpha, hashString, mulberry32, TAU } from '../utils.js';

export function createTerrainCache(world) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext('2d');

  paintOpenWater(ctx, world);
  paintSubmergedCauseways(ctx, world);
  for (const islet of world.islets) paintShelf(ctx, islet);
  for (const islet of world.islets) paintIslet(ctx, islet);
  paintWaterGrain(ctx, world);
  return { canvas };
}

function paintOpenWater(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  gradient.addColorStop(0, '#0d2942');
  gradient.addColorStop(0.45, '#15566a');
  gradient.addColorStop(1, '#0b233d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  const random = mulberry32(9182);
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 2;
  for (let i = 0; i < 260; i++) {
    const x = random() * WORLD_WIDTH;
    const y = random() * WORLD_HEIGHT;
    const len = 24 + random() * 58;
    ctx.strokeStyle = random() > 0.5 ? '#2b7888' : '#0a1c31';
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y - 4 - random() * 6, x + len / 2, y + random() * 3);
    ctx.stroke();
  }
  ctx.restore();
}

function paintSubmergedCauseways(ctx, world) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const causeway of world.causeways) {
    const { aIslet, bIslet } = causeway;
    ctx.strokeStyle = 'rgba(151, 181, 147, 0.20)';
    ctx.lineWidth = causeway.width * 2.6;
    ctx.beginPath();
    ctx.moveTo(aIslet.x, aIslet.y);
    const mx = (aIslet.x + bIslet.x) / 2 + (causeway.width % 2 ? 36 : -30);
    const my = (aIslet.y + bIslet.y) / 2 + 18;
    ctx.quadraticCurveTo(mx, my, bIslet.x, bIslet.y);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(220, 210, 161, 0.18)';
    ctx.lineWidth = causeway.width * 1.35;
    ctx.setLineDash([26, 18]);
    ctx.beginPath();
    ctx.moveTo(aIslet.x, aIslet.y);
    ctx.quadraticCurveTo(mx, my, bIslet.x, bIslet.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function paintShelf(ctx, islet) {
  ctx.save();
  traceIsletPath(ctx, islet, 1.36);
  ctx.fillStyle = 'rgba(63, 161, 151, 0.27)';
  ctx.fill();
  traceIsletPath(ctx, islet, 1.18);
  ctx.fillStyle = 'rgba(112, 186, 164, 0.20)';
  ctx.fill();
  ctx.restore();
}

function paintIslet(ctx, islet) {
  ctx.save();

  traceIsletPath(ctx, islet, 1.035);
  ctx.fillStyle = '#c9b77f';
  ctx.fill();
  ctx.strokeStyle = 'rgba(229, 218, 165, 0.48)';
  ctx.lineWidth = 5;
  ctx.stroke();

  traceIsletPath(ctx, islet, 0.96);
  ctx.fillStyle = islet.palette.light;
  ctx.fill();

  traceIsletPath(ctx, islet, 0.86);
  const inner = ctx.createRadialGradient(islet.x, islet.y, 20, islet.x, islet.y, Math.max(islet.rx, islet.ry));
  inner.addColorStop(0, islet.palette.ground);
  inner.addColorStop(0.72, islet.palette.dark);
  inner.addColorStop(1, islet.palette.ground);
  ctx.fillStyle = inner;
  ctx.fill();

  paintGroundTexture(ctx, islet);
  paintBiomeDecor(ctx, islet);
  ctx.restore();
}

function paintGroundTexture(ctx, islet) {
  const random = mulberry32(hashString(`texture:${islet.key}`));
  traceIsletPath(ctx, islet, 0.88);
  ctx.clip();
  for (let i = 0; i < 150; i++) {
    const p = randomPointOnIslet(islet, random, false);
    ctx.globalAlpha = 0.08 + random() * 0.13;
    ctx.fillStyle = random() > 0.52 ? islet.palette.light : islet.palette.dark;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 8 + random() * 28, 3 + random() * 12, random() * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintBiomeDecor(ctx, islet) {
  const random = mulberry32(hashString(`decor:${islet.key}`));
  if (islet.biome === 'wreck') paintWreckCove(ctx, islet, random);
  if (islet.biome === 'coconut') paintCoconutGrove(ctx, islet, random);
  if (islet.biome === 'mangrove') paintMangroveMaze(ctx, islet, random);
  if (islet.biome === 'marsh') paintReedMarsh(ctx, islet, random);
  if (islet.biome === 'basalt') paintBasaltPoint(ctx, islet, random);
  if (islet.biome === 'sandbar') paintBoneSandbar(ctx, islet, random);
}

function paintWreckCove(ctx, islet, random) {
  for (let i = 0; i < 10; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawPalm(ctx, p.x, p.y, 19 + random() * 9, random() * TAU);
  }
  for (let i = 0; i < 18; i++) {
    const p = randomPointOnIslet(islet, random, i % 3 === 0);
    drawPlankDebris(ctx, p.x, p.y, random() * TAU, random);
  }
  drawBrokenHull(ctx, islet.x - 72, islet.y - 34, -0.38);
  drawPalm(ctx, islet.x + 145, islet.y - 118, 27, 1.2);
  drawPalm(ctx, islet.x - 176, islet.y + 116, 22, -0.7);
}

function paintCoconutGrove(ctx, islet, random) {
  for (let i = 0; i < 29; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawPalm(ctx, p.x, p.y, 20 + random() * 12, random() * TAU);
  }
  for (let i = 0; i < 18; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawGrassTuft(ctx, p.x, p.y, '#8bb65e', random);
  }
}

function paintMangroveMaze(ctx, islet, random) {
  for (let i = 0; i < 31; i++) {
    const p = randomPointOnIslet(islet, random, i % 4 === 0);
    drawMangrove(ctx, p.x, p.y, 22 + random() * 14, random);
  }
  for (let i = 0; i < 16; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawRootTangle(ctx, p.x, p.y, random() * TAU, random);
  }
}

function paintReedMarsh(ctx, islet, random) {
  for (let i = 0; i < 130; i++) {
    const p = randomPointOnIslet(islet, random, i % 5 === 0);
    drawReedClump(ctx, p.x, p.y, random);
  }
  for (let i = 0; i < 10; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawTaroLeaves(ctx, p.x, p.y, random() * TAU);
  }
}

function paintBasaltPoint(ctx, islet, random) {
  for (let i = 0; i < 42; i++) {
    const p = randomPointOnIslet(islet, random, i % 4 === 0);
    drawBasaltColumn(ctx, p.x, p.y, 8 + random() * 15, random);
  }
  for (let i = 0; i < 8; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawPalm(ctx, p.x, p.y, 16 + random() * 8, random() * TAU);
  }
}

function paintBoneSandbar(ctx, islet, random) {
  for (let i = 0; i < 52; i++) {
    const p = randomPointOnIslet(islet, random, i % 2 === 0);
    drawShellChip(ctx, p.x, p.y, random() * TAU, random);
  }
  drawWhaleRibs(ctx, islet.x - 40, islet.y + 20, 0.28);
  for (let i = 0; i < 7; i++) {
    const p = randomPointOnIslet(islet, random, false);
    drawGrassTuft(ctx, p.x, p.y, '#b6ae68', random);
  }
}

function drawPalm(ctx, x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#6f4a30';
  ctx.lineWidth = Math.max(2, size * 0.13);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.1, -size * 0.42, size * 0.22, -size * 0.7);
  ctx.stroke();
  ctx.translate(size * 0.22, -size * 0.7);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.2;
    ctx.strokeStyle = i % 2 ? '#3f874b' : '#5aa354';
    ctx.lineWidth = size * 0.12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * size * 0.42, Math.sin(a) * size * 0.24, Math.cos(a) * size * 0.82, Math.sin(a) * size * 0.38);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c5b33';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.14, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawPlankDebris(ctx, x, y, angle, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = random() > 0.5 ? '#7a5137' : '#986845';
  ctx.strokeStyle = 'rgba(35,22,14,0.42)';
  for (let i = 0; i < 2 + Math.floor(random() * 2); i++) {
    ctx.beginPath();
    ctx.roundRect(-18 + i * 13, -3 + random() * 4, 30 + random() * 18, 5, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrokenHull(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#5f3c2e';
  ctx.strokeStyle = '#2d1d18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-92, 18);
  ctx.quadraticCurveTo(-40, -56, 78, -28);
  ctx.quadraticCurveTo(50, 15, -8, 38);
  ctx.quadraticCurveTo(-58, 43, -92, 18);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#b78956';
  ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-66 + i * 24, -20 + i * 2);
    ctx.lineTo(-58 + i * 21, 24 - i);
    ctx.stroke();
  }
  ctx.strokeStyle = '#38241d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -31);
  ctx.lineTo(20, -92);
  ctx.stroke();
  ctx.fillStyle = 'rgba(221,213,169,0.55)';
  ctx.beginPath();
  ctx.moveTo(22, -88);
  ctx.lineTo(70, -55);
  ctx.lineTo(25, -40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMangrove(ctx, x, y, size, random) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + random() * 0.35;
    ctx.strokeStyle = '#5b4734';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * size * 0.24, Math.sin(a) * size * 0.24 + size * 0.14, Math.cos(a) * size * 0.55, Math.sin(a) * size * 0.55 + size * 0.25);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#294f38' : '#386642';
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.ellipse((random() - 0.5) * size * 0.5, -size * 0.28 + (random() - 0.5) * size * 0.3, size * 0.48, size * 0.34, random() * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawRootTangle(ctx, x, y, angle, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(88, 63, 44, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-18 + i * 8, 8);
    ctx.quadraticCurveTo(-8 + i * 6, -8 - random() * 8, 13 + i * 4, 8 + random() * 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReedClump(ctx, x, y, random) {
  ctx.save();
  ctx.translate(x, y);
  const blades = 5 + Math.floor(random() * 5);
  for (let i = 0; i < blades; i++) {
    const lean = (random() - 0.5) * 12;
    const h = 14 + random() * 22;
    ctx.strokeStyle = random() > 0.45 ? '#b7a95c' : '#758f45';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo((random() - 0.5) * 10, 8);
    ctx.quadraticCurveTo(lean * 0.3, -h * 0.45, lean, -h);
    ctx.stroke();
    if (random() > 0.66) {
      ctx.fillStyle = '#c68c55';
      ctx.fillRect(lean - 1.5, -h - 5, 3, 8);
    }
  }
  ctx.restore();
}

function drawTaroLeaves(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + 0.3;
    ctx.fillStyle = i % 2 ? '#55884e' : '#6b9b52';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 7, Math.sin(a) * 5, 11, 6, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBasaltColumn(ctx, x, y, size, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(random() * TAU);
  ctx.fillStyle = random() > 0.5 ? '#384147' : '#4a5354';
  ctx.strokeStyle = '#1e272c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    const px = Math.cos(a) * size;
    const py = Math.sin(a) * size * 0.78;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(178,183,157,0.16)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.18, -size * 0.22, size * 0.38, size * 0.18, -0.4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawShellChip(ctx, x, y, angle, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = random() > 0.5 ? '#ded4aa' : '#b9aa83';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4 + random() * 5, 2 + random() * 3, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawWhaleRibs(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = 'rgba(229, 221, 184, 0.72)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-52 + i * 16, 10);
    ctx.quadraticCurveTo(-46 + i * 15, -34 - i * 2, -20 + i * 11, -54 + i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = '#b8a879';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-65, 13);
  ctx.lineTo(72, 2);
  ctx.stroke();
  ctx.restore();
}

function drawGrassTuft(ctx, x, y, color, random) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo((random() - 0.5) * 18, -8 - random() * 8);
    ctx.stroke();
  }
  ctx.restore();
}

function paintWaterGrain(ctx, world) {
  const random = mulberry32(41999);
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#d9f0dc';
  for (let i = 0; i < 500; i++) {
    const x = random() * WORLD_WIDTH;
    const y = random() * WORLD_HEIGHT;
    ctx.fillRect(x, y, 1 + random() * 2, 1);
  }
  ctx.restore();
}
