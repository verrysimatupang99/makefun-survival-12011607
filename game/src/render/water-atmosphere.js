import { traceIsletPath } from '../world/archipelago.js';
import { daylightAmount } from '../systems/time-weather.js';
import { clamp, TAU } from '../utils.js';

export function drawTideAndWaveMotion(ctx, state, world) {
  ctx.save();
  const phase = state.time * 42;
  for (const islet of world.islets) {
    const exposed = 1 + clamp(-state.tide, -1, 1) * 0.055;
    ctx.strokeStyle = 'rgba(223, 236, 204, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([18, 15]);
    ctx.lineDashOffset = -phase * 0.18;
    traceIsletPath(ctx, islet, exposed, 110);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(105, 210, 199, 0.20)';
    ctx.lineWidth = 5;
    traceIsletPath(ctx, islet, exposed + 0.055 + Math.sin(state.time * 1.7 + islet.seed) * 0.008, 110);
    ctx.stroke();
  }

  ctx.lineCap = 'round';
  for (const causeway of world.causeways) {
    const visible = state.tide < 0.35;
    if (!visible) continue;
    const a = causeway.aIslet;
    const b = causeway.bIslet;
    const mx = (a.x + b.x) / 2 + (causeway.width % 2 ? 36 : -30);
    const my = (a.y + b.y) / 2 + 18;
    ctx.strokeStyle = state.tide < -0.18 ? 'rgba(230, 217, 159, 0.34)' : 'rgba(122, 206, 190, 0.22)';
    ctx.lineWidth = causeway.width * (state.tide < -0.18 ? 1.45 : 1.1);
    ctx.setLineDash([30, 18]);
    ctx.lineDashOffset = -phase * 0.24;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (state.weather.rain > 0.18) {
    ctx.fillStyle = 'rgba(183, 229, 216, 0.24)';
    const count = Math.floor(26 * state.weather.rain);
    for (let i = 0; i < count; i++) {
      const seed = i * 173.31;
      const x = state.camera.x - 520 + ((seed + state.time * 51) % 1040);
      const y = state.camera.y - 350 + ((seed * 1.73 + state.time * 37) % 700);
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + (i % 3), 1.2, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawAtmosphereOverlay(ctx, state, width, height) {
  const daylight = daylightAmount(state);
  const rain = state.weather.intensity;
  const darkness = clamp((1 - daylight) * 0.42 + rain * 0.09, 0, 0.54);

  ctx.save();
  if (darkness > 0.02) {
    ctx.fillStyle = `rgba(10, 18, 47, ${darkness})`;
    ctx.fillRect(0, 0, width, height);
  }

  const dusk = Math.max(0, 1 - Math.abs(daylight - 0.38) / 0.2);
  if (dusk > 0.05) {
    const warm = ctx.createLinearGradient(0, 0, width, height);
    warm.addColorStop(0, `rgba(255, 151, 67, ${0.10 * dusk})`);
    warm.addColorStop(0.55, 'rgba(255, 151, 67, 0)');
    warm.addColorStop(1, `rgba(52, 101, 122, ${0.10 * dusk})`);
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, width, height);
  }

  if (rain > 0.03) drawRainStreaks(ctx, state, width, height, rain);

  if (state.camp.fireLit || state.weather.lightning > 0.12) {
    const px = width / 2 + state.player.x - state.camera.x;
    const py = height / 2 + state.player.y - state.camera.y;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(px, py, 18, px, py, 265);
    glow.addColorStop(0, `rgba(255, 154, 67, ${state.camp.fireLit ? 0.30 : 0.10})`);
    glow.addColorStop(0.45, `rgba(119, 158, 164, ${state.weather.lightning * 0.22})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (state.weather.lightning > 0) {
    ctx.fillStyle = `rgba(223, 237, 255, ${state.weather.lightning * 0.32})`;
    ctx.fillRect(0, 0, width, height);
  }

  const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.34, width / 2, height / 2, height * 0.78);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0, 10, 18, 0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawRainStreaks(ctx, state, width, height, rain) {
  const drops = Math.floor(45 + rain * 130);
  const wind = state.weather.wind * 0.55;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < drops; i++) {
    const seed = i * 197.17;
    const speed = 410 + (i % 7) * 29;
    const x = ((seed + state.time * (wind + 40)) % (width + 160)) - 80;
    const y = ((seed * 2.31 + state.time * speed) % (height + 120)) - 60;
    const len = 13 + rain * 20 + (i % 5);
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(210,235,231,0.48)' : 'rgba(154,205,210,0.34)';
    ctx.lineWidth = i % 6 === 0 ? 1.7 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - wind * 0.08, y + len);
    ctx.stroke();
  }
  ctx.restore();
}
