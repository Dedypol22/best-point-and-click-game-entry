// LANTERNKEEPER — audio.js: synthesized ambience and effects (WebAudio).
// One job: every sound is made here, from oscillators and noise \u2014 no
// audio files, no network. Starts only after the first user gesture.

let ctx = null;
let muted = false;
let ambienceNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (ambienceNodes) {
    ambienceNodes.gain.gain.value = muted ? 0 : 0.05;
  }
  return muted;
}

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// Gentle looping surf: filtered noise, swells slowly. Called once, on
// the first click or keypress, so browsers allow it.
export function startAmbience() {
  const ac = ensureCtx();
  if (!ac || ambienceNodes) return;
  try {
    const len = ac.sampleRate * 2;
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    // Seeded noise: the surf loop is identical every run.
    let s = 123456789;
    for (let i = 0; i < len; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      data[i] = (s / 0x40000000 - 1) * 0.5;
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ac.createGain();
    gain.gain.value = muted ? 0 : 0.05;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
    lfo.start();
    ambienceNodes = { gain };
  } catch {
    // Sound is garnish: a failed AudioContext never breaks the game.
  }
}

function blip(freq, dur, type, vol, when = 0) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    // Ignore audio errors.
  }
}

// Named effects the game triggers: click, take, pour, beam, spark, trade,
// crank, gull cry, and the lamp's low hum when the light returns.
export function playSfx(name) {
  if (muted) return;
  switch (name) {
    case 'click': blip(660, 0.07, 'triangle', 0.12); break;
    case 'take': blip(520, 0.09, 'triangle', 0.14); blip(780, 0.12, 'triangle', 0.12, 0.07); break;
    case 'pour': blip(300, 0.25, 'sine', 0.12); blip(220, 0.3, 'sine', 0.1, 0.12); break;
    case 'beam': blip(140, 0.35, 'sawtooth', 0.1); blip(90, 0.4, 'sawtooth', 0.12, 0.15); break;
    case 'spark': blip(1800, 0.06, 'square', 0.06); blip(2400, 0.08, 'square', 0.05, 0.05); break;
    case 'trade': blip(880, 0.1, 'triangle', 0.14); blip(1170, 0.14, 'triangle', 0.12, 0.09); break;
    case 'crank': blip(200, 0.12, 'square', 0.1); blip(260, 0.12, 'square', 0.1, 0.1); blip(330, 0.16, 'square', 0.1, 0.2); break;
    case 'gull': blip(1400, 0.12, 'sine', 0.1); blip(1100, 0.16, 'sine', 0.09, 0.1); break;
    case 'hum': blip(110, 1.4, 'sine', 0.08); blip(165, 1.4, 'sine', 0.05, 0.1); break;
    default: blip(440, 0.07, 'triangle', 0.1); break;
  }
}
