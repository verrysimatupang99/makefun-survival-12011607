import { TAU, clamp } from '../utils.js';

export function updateEffects(state, dt) {
  state.damageFlash = Math.max(0, state.damageFlash - dt * 1.8);
  state.screenShake = Math.max(0, state.screenShake - dt * 1.9);

  for (const floater of state.floaters) {
    floater.life -= dt;
    floater.y += floater.vy * dt;
  }
  state.floaters = state.floaters.filter((floater) => floater.life > 0);

  for (const particle of state.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 70 * dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);

  for (const slash of state.slashes) slash.life -= dt;
  state.slashes = state.slashes.filter((slash) => slash.life > 0);
  for (const splash of state.splashes) splash.life -= dt;
  state.splashes = state.splashes.filter((splash) => splash.life > 0);
}

export function drawWorldEffects(ctx, state) {
  for (const splash of state.splashes) drawSplash(ctx, splash);
  for (const particle of state.particles) drawParticle(ctx, particle);
  for (const slash of state.slashes) drawSlash(ctx, slash);
  for (const floater of state.floaters) drawFloater(ctx, floater);
}

function drawParticle(ctx, particle) {
  const t = clamp(particle.life / particle.maxLife, 0, 1);
  ctx.save();
  ctx.globalAlpha = t;
  ctx.fillStyle = particle.color;
  if (particle.kind === 'ember' || particle.kind === 'spark') {
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 7;
  }
  ctx.beginPath();
  ctx.ellipse(particle.x, particle.y, particle.size * t, particle.size * 0.58 * t, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSlash(ctx, slash) {
  const t = slash.life / slash.maxLife;
  ctx.save();
  ctx.translate(slash.x, slash.y);
  ctx.rotate(slash.angle);
  ctx.globalAlpha = t;
  ctx.strokeStyle = slash.color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 25 + (1 - t) * 22, -0.75, 0.75);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,230,0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 19 + (1 - t) * 20, -0.6, 0.6);
  ctx.stroke();
  ctx.restore();
}

function drawSplash(ctx, splash) {
  const t = splash.life / splash.maxLife;
  ctx.save();
  ctx.globalAlpha = t * 0.65;
  ctx.strokeStyle = '#a9e2d9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(splash.x, splash.y, splash.size * (1.4 - t), splash.size * 0.42 * (1.4 - t), 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawFloater(ctx, floater) {
  const t = clamp(floater.life / floater.maxLife, 0, 1);
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 1.6);
  ctx.font = `900 ${floater.size}px "Avenir Next", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(1, 16, 20, 0.86)';
  ctx.strokeText(floater.text, floater.x, floater.y);
  ctx.fillStyle = floater.color;
  ctx.fillText(floater.text, floater.x, floater.y);
  ctx.restore();
}

export function drawScreenFeedback(ctx, state, width, height) {
  if (state.damageFlash > 0) {
    ctx.save();
    ctx.globalAlpha = state.damageFlash * 0.33;
    const gradient = ctx.createRadialGradient(width / 2, height / 2, height * 0.2, width / 2, height / 2, height * 0.72);
    gradient.addColorStop(0, 'rgba(255,0,0,0)');
    gradient.addColorStop(1, 'rgba(210,45,37,0.85)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
