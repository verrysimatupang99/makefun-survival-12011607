let audio = null;

export function startMonsoonAudio() {
  if (audio) return;
  try {
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = 0.13;
    master.connect(context.destination);

    const rain = makeNoiseSource(context);
    const rainFilter = context.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.55;
    const rainGain = context.createGain();
    rainGain.gain.value = 0.05;
    rain.connect(rainFilter).connect(rainGain).connect(master);
    rain.start();

    const fire = makeNoiseSource(context);
    const fireFilter = context.createBiquadFilter();
    fireFilter.type = 'lowpass';
    fireFilter.frequency.value = 420;
    const fireGain = context.createGain();
    fireGain.gain.value = 0.015;
    fire.connect(fireFilter).connect(fireGain).connect(master);
    fire.start();

    const drone = context.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 74;
    const droneGain = context.createGain();
    droneGain.gain.value = 0.018;
    drone.connect(droneGain).connect(master);
    drone.start();

    audio = { context, master, rainGain, fireGain, droneGain, thunderAt: 0 };
  } catch {
    audio = null;
  }
}

export function updateMonsoonAudio(state, world, dt) {
  if (!audio) return;
  const { context, rainGain, fireGain, droneGain } = audio;
  const now = context.currentTime;
  rainGain.gain.setTargetAtTime(0.018 + state.weather.rain * 0.085, now, 0.35);
  const nearFire = state.camp.fireLit ? 0.035 : 0.004;
  fireGain.gain.setTargetAtTime(nearFire, now, 0.5);
  droneGain.gain.setTargetAtTime(0.006 + state.weather.intensity * 0.025, now, 0.7);

  audio.thunderAt -= dt;
  if (state.weather.lightning > 0.35 && audio.thunderAt <= 0) {
    audio.thunderAt = 8;
    thunder(context, audio.master);
  }
}

function makeNoiseSource(context) {
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.82 + white * 0.18;
    data[i] = last * 2.2;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function thunder(context, master) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(58, context.currentTime);
  osc.frequency.exponentialRampToValueAtTime(31, context.currentTime + 1.4);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.11, context.currentTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.6);
  osc.connect(gain).connect(master);
  osc.start();
  osc.stop(context.currentTime + 1.7);
}
