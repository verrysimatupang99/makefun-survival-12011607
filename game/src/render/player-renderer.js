import { TAU } from '../utils.js';

export function drawPlayer(ctx, state) {
  const p = state.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 15, 7, 0, 0, TAU);
  ctx.fill();

  const bob = Math.sin(p.step) * 1.8;
  ctx.rotate(p.angle);

  if (state.player.attackCooldown > 0.31) drawAttackArc(ctx, state.player.attackCooldown);

  ctx.strokeStyle = '#3b2d22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -7);
  ctx.lineTo(8 + bob * 0.2, -13);
  ctx.moveTo(-2, 7);
  ctx.lineTo(8 - bob * 0.2, 13);
  ctx.stroke();

  ctx.fillStyle = '#b85e35';
  ctx.strokeStyle = '#38251d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 9, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dfb28a';
  ctx.beginPath();
  ctx.ellipse(10, 0, 8, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#211713';
  ctx.beginPath();
  ctx.ellipse(12, -1, 5, 5, 0, Math.PI * 1.1, Math.PI * 1.9);
  ctx.fill();

  ctx.strokeStyle = '#e0b15f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-22, 0);
  ctx.stroke();

  if (state.tools?.bambooSpear || state.tools?.wreckMachete) {
    ctx.strokeStyle = state.tools.wreckMachete ? '#aebdb5' : '#c99b57';
    ctx.lineWidth = state.tools.wreckMachete ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(38, 0);
    ctx.stroke();
    ctx.fillStyle = state.tools.wreckMachete ? '#d8e4dc' : '#e8d19a';
    ctx.beginPath();
    ctx.moveTo(43, 0);
    ctx.lineTo(34, -5);
    ctx.lineTo(35, 5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  ctx.save();
  ctx.font = '800 11px "Avenir Next", sans-serif';
  const label = 'RAKA';
  const width = ctx.measureText(label).width + 15;
  ctx.fillStyle = 'rgba(3, 24, 28, 0.72)';
  ctx.strokeStyle = 'rgba(231, 189, 98, 0.38)';
  ctx.beginPath();
  ctx.roundRect(p.x - width / 2, p.y - 50, width, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0d991';
  ctx.textAlign = 'center';
  ctx.fillText(label, p.x, p.y - 37);
  ctx.restore();
}

function drawAttackArc(ctx, cooldown) {
  const t = (cooldown - 0.31) / 0.2;
  ctx.save();
  ctx.globalAlpha = Math.max(0, t) * 0.7;
  ctx.strokeStyle = '#f6d77e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(20, 0, 31, -0.8, 0.8);
  ctx.stroke();
  ctx.restore();
}
