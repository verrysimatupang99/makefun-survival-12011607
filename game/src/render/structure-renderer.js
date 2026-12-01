import { TAU } from '../utils.js';

export function drawStructures(ctx, state, world) {
  const sorted = [...world.structures].sort((a, b) => a.y - b.y);
  for (const structure of sorted) {
    if (!isOnScreen(state, structure.x, structure.y, 150)) continue;
    ctx.save();
    ctx.translate(structure.x, structure.y);
    ctx.rotate(structure.angle ?? 0);
    drawStructure(ctx, structure, state.time);
    ctx.restore();
  }
  if (state.rescue.active || state.ended === 'rescued') drawRescueBoat(ctx, state);
}

function isOnScreen(state, x, y, margin) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return x > state.camera.x - w / 2 - margin && x < state.camera.x + w / 2 + margin
    && y > state.camera.y - h / 2 - margin && y < state.camera.y + h / 2 + margin;
}

function drawStructure(ctx, structure, time) {
  switch (structure.type) {
    case 'campfire': return drawCampfire(ctx, structure, time);
    case 'leafShelter': return drawLeafShelter(ctx, structure);
    case 'rainCatcher': return drawRainCatcher(ctx, structure, time);
    case 'dryingRack': return drawDryingRack(ctx, structure);
    case 'rescueRaft': return drawRescueRaft(ctx, structure, time);
    case 'signalPyre': return drawSignalPyre(ctx, structure, time);
    default: return drawCampfire(ctx, structure, time);
  }
}

function drawShadow(ctx, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 10, w, h, 0, 0, TAU);
  ctx.fill();
}

export function drawCampfire(ctx, structure, time) {
  drawShadow(ctx, 30, 11);
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    ctx.fillStyle = i % 2 ? '#818476' : '#686f64';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 21, Math.sin(a) * 13 + 4, 6, 4, a, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = '#5d3b24';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, 9);
  ctx.lineTo(15, -6);
  ctx.moveTo(-13, -7);
  ctx.lineTo(16, 8);
  ctx.stroke();
  if (structure.lit) {
    const flicker = Math.sin(time * 9) * 2 + Math.sin(time * 17) * 1.2;
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 64);
    glow.addColorStop(0, 'rgba(255, 178, 74, 0.56)');
    glow.addColorStop(0.42, 'rgba(255, 112, 48, 0.20)');
    glow.addColorStop(1, 'rgba(255, 112, 48, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#ff743d';
    flamePath(ctx, -1, -7, 19 + flicker, 34 + flicker);
    ctx.fill();
    ctx.fillStyle = '#ffc653';
    flamePath(ctx, 3, -2, 12 - flicker * 0.2, 23 - flicker * 0.4);
    ctx.fill();
    ctx.fillStyle = '#fff0a3';
    flamePath(ctx, -2, 1, 6, 12);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(180,180,160,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(5, -14, -2, -24);
    ctx.stroke();
  }
  ctx.restore();
}

function flamePath(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.quadraticCurveTo(x + w / 2, y - h * 0.1, x + w * 0.34, y + h / 2);
  ctx.quadraticCurveTo(x, y + h * 0.72, x - w * 0.34, y + h / 2);
  ctx.quadraticCurveTo(x - w / 2, y - h * 0.1, x, y - h / 2);
}

function drawLeafShelter(ctx) {
  drawShadow(ctx, 48, 16);
  ctx.strokeStyle = '#694b31';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-38, 22);
  ctx.lineTo(0, -43);
  ctx.lineTo(40, 22);
  ctx.moveTo(-30, 22);
  ctx.lineTo(32, 22);
  ctx.stroke();
  const roof = ctx.createLinearGradient(0, -43, 0, 22);
  roof.addColorStop(0, '#6c974e');
  roof.addColorStop(1, '#365e39');
  ctx.fillStyle = roof;
  ctx.strokeStyle = '#24452d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-45, 22);
  ctx.lineTo(0, -48);
  ctx.lineTo(47, 22);
  ctx.quadraticCurveTo(0, 34, -45, 22);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(221, 205, 125, 0.28)';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10, 19);
    ctx.lineTo(i * 4, -34 + Math.abs(i) * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#101b18';
  ctx.beginPath();
  ctx.ellipse(0, 19, 17, 10, 0, 0, TAU);
  ctx.fill();
}

function drawRainCatcher(ctx, structure, time) {
  drawShadow(ctx, 38, 11);
  ctx.strokeStyle = '#6a5134';
  ctx.lineWidth = 4;
  for (const x of [-26, 26]) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x * 0.65, -30);
    ctx.stroke();
  }
  const shimmer = 0.16 + Math.sin(time * 3) * 0.04;
  ctx.fillStyle = `rgba(77, 155, 151, ${0.45 + shimmer})`;
  ctx.strokeStyle = '#2d6967';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -29);
  ctx.lineTo(0, -43);
  ctx.lineTo(35, -29);
  ctx.lineTo(10, -8);
  ctx.lineTo(-11, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#667d7d';
  ctx.strokeStyle = '#2c4243';
  ctx.beginPath();
  ctx.roundRect(-13, 2, 26, 29, 5);
  ctx.fill();
  ctx.stroke();
  const water = Math.min(1, (structure.waterStored ?? 0) / 4);
  ctx.fillStyle = '#75d5d8';
  ctx.fillRect(-10, 27 - water * 18, 20, Math.max(2, water * 18));
}

function drawDryingRack(ctx) {
  drawShadow(ctx, 39, 10);
  ctx.strokeStyle = '#6c4d31';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-31, 23);
  ctx.lineTo(-24, -31);
  ctx.moveTo(31, 23);
  ctx.lineTo(24, -31);
  ctx.moveTo(-29, -22);
  ctx.lineTo(29, -22);
  ctx.moveTo(-27, -5);
  ctx.lineTo(27, -5);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const x = -19 + i * 13;
    ctx.strokeStyle = '#b79554';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, -22);
    ctx.lineTo(x, -8);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#8b6750' : '#b87d58';
    ctx.beginPath();
    ctx.ellipse(x, 0, 4, 9, 0.1, 0, TAU);
    ctx.fill();
  }
}

function drawRescueRaft(ctx, structure, time) {
  drawShadow(ctx, 59, 17);
  ctx.save();
  ctx.rotate(Math.sin(time * 1.3) * 0.015);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#8c633e' : '#a17143';
    ctx.strokeStyle = '#4a3324';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-50, -20 + i * 8, 100, 7, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = '#c2a261';
  ctx.lineWidth = 3;
  for (const x of [-31, 0, 31]) {
    ctx.beginPath();
    ctx.moveTo(x, -24);
    ctx.lineTo(x, 29);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4029';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, -20);
  ctx.lineTo(8, -78);
  ctx.stroke();
  ctx.fillStyle = 'rgba(225, 215, 174, 0.9)';
  ctx.strokeStyle = '#9f8d61';
  ctx.beginPath();
  ctx.moveTo(10, -76);
  ctx.lineTo(52, -45);
  ctx.lineTo(10, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a03f34';
  ctx.beginPath();
  ctx.moveTo(12, -72);
  ctx.lineTo(31, -57);
  ctx.lineTo(12, -49);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSignalPyre(ctx, structure, time) {
  drawShadow(ctx, 42, 13);
  for (let level = 0; level < 4; level++) {
    const width = 48 - level * 8;
    ctx.fillStyle = level % 2 ? '#626b62' : '#4b5853';
    ctx.strokeStyle = '#263635';
    ctx.beginPath();
    ctx.roundRect(-width / 2, 20 - level * 15, width, 13, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b3b25';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-19, -41);
  ctx.lineTo(19, -60);
  ctx.moveTo(18, -41);
  ctx.lineTo(-17, -61);
  ctx.stroke();
  const pulse = 0.5 + Math.sin(time * 5.2) * 0.12;
  ctx.fillStyle = `rgba(255, 141, 57, ${pulse})`;
  flamePath(ctx, 0, -51, 17, 27);
  ctx.fill();
  ctx.fillStyle = '#ffe083';
  flamePath(ctx, 2, -49, 8, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 216, 169, 0.72)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(1, -71 - i * 12);
    ctx.quadraticCurveTo(10 + i * 3, -79 - i * 13, 2 + i * 8, -91 - i * 13);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(213, 232, 217, 0.76)';
  ctx.beginPath();
  ctx.moveTo(28, -63);
  ctx.lineTo(44, -72);
  ctx.lineTo(39, -54);
  ctx.closePath();
  ctx.fill();
}

function drawRescueBoat(ctx, state) {
  const x = state.rescue.boatX || state.player.x + 270;
  const y = state.rescue.boatY || state.player.y - 180;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 70, 14, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6e422f';
  ctx.strokeStyle = '#2f1e18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-72, 0);
  ctx.quadraticCurveTo(-30, 26, 54, 15);
  ctx.quadraticCurveTo(76, 6, 70, -7);
  ctx.quadraticCurveTo(12, 4, -72, 0);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#5a3928';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -92);
  ctx.stroke();
  ctx.fillStyle = '#e7dcb6';
  ctx.beginPath();
  ctx.moveTo(4, -90);
  ctx.lineTo(58, -36);
  ctx.lineTo(4, -18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b54435';
  ctx.beginPath();
  ctx.moveTo(-4, -84);
  ctx.lineTo(-48, -39);
  ctx.lineTo(-4, -24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
