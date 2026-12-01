import { DAY_LENGTH_SECONDS, FINAL_DAY } from '../config.js';
import { clamp, lerp, TAU } from '../utils.js';

const MONSOON_FRONTS = [
  { name: 'Gerimis Bakau', base: 0.28, wind: 11, pressure: 1006 },
  { name: 'Langit Besi', base: 0.36, wind: 15, pressure: 1002 },
  { name: 'Badai Damar', base: 0.66, wind: 27, pressure: 993 },
  { name: 'Hujan Rawa', base: 0.52, wind: 21, pressure: 997 },
  { name: 'Angin Muara', base: 0.42, wind: 24, pressure: 999 },
  { name: 'Badai Gelagah', base: 0.72, wind: 31, pressure: 990 },
  { name: 'Langit Retak', base: 0.82, wind: 36, pressure: 985 },
  { name: 'Badai Tulang', base: 0.88, wind: 40, pressure: 980 },
  { name: 'Puncak Musim', base: 0.96, wind: 46, pressure: 972 },
];

export function updateTimeWeather(state, dt) {
  state.time += dt;
  state.weather.lightning = Math.max(0, state.weather.lightning - dt * 2.8);
  if (state.freezeTime) return;

  state.elapsed += dt;
  const previousClock = state.clock01;
  state.clock01 += dt / DAY_LENGTH_SECONDS;
  if (state.clock01 >= 1) {
    state.clock01 -= 1;
    state.day += 1;
    state.uiDirty = true;
    state.journalDirty = true;
  }

  const tidePhase = (state.elapsed / 88) * TAU + state.day * 0.61;
  const newTide = Math.sin(tidePhase);
  state.tideRate = (newTide - state.tide) / Math.max(dt, 0.001);
  state.tide = newTide;

  const front = MONSOON_FRONTS[clamp(state.day - 1, 0, FINAL_DAY - 1)];
  const diurnal = 0.15 * Math.sin(state.clock01 * TAU - 1.2) + 0.08 * Math.sin(state.elapsed * 0.043);
  const squall = Math.max(0, Math.sin(state.elapsed * 0.021 + state.day * 1.9)) * 0.16;
  state.weather.frontName = front.name;
  state.weather.target = clamp(front.base + diurnal + squall, 0.12, 1);
  state.weather.rain = lerp(state.weather.rain, state.weather.target, 1 - Math.exp(-dt * 0.45));
  state.weather.intensity = clamp(state.weather.rain * 0.82 + squall, 0, 1);
  state.weather.wind = Math.round(front.wind + 9 * state.weather.intensity + 5 * Math.sin(state.elapsed * 0.03));
  state.weather.pressure = Math.round(front.pressure - 7 * state.weather.intensity);

  state.weather.thunderTimer -= dt;
  if (state.weather.thunderTimer <= 0) {
    if (state.weather.intensity > 0.55 && Math.random() < 0.72) {
      state.weather.lightning = 0.45 + Math.random() * 0.45;
    }
    state.weather.thunderTimer = 5 + Math.random() * 12;
  }
}

export function daylightAmount(state) {
  const sun = Math.sin((state.clock01 - 0.25) * TAU);
  return clamp(sun * 0.72 + 0.52, 0.05, 1);
}

export function isNight(state) {
  return daylightAmount(state) < 0.28;
}

export function tideWord(state) {
  if (state.tideRate > 0.012) return 'pasang naik';
  if (state.tideRate < -0.012) return 'surut turun';
  return state.tide > 0.2 ? 'pasang penuh' : 'surut rendah';
}
