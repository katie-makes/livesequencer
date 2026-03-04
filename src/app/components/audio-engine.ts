// Web Audio API drum sound synthesizer
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playKick() {
  const ctx = getAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(150, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
  gain.gain.setValueAtTime(1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.5);
}

export function playSnare() {
  const ctx = getAudioContext();
  // Noise burst
  const bufferSize = ctx.sampleRate * 0.2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(1, ctx.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(ctx.currentTime);
  // Body tone
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(100, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
  oscGain.gain.setValueAtTime(0.7, ctx.currentTime);
  oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.2);
}

export function playOpenHiHat() {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * 0.3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 10000;
  filter.Q.value = 1;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(ctx.currentTime);
}

export function playClosedHiHat() {
  const ctx = getAudioContext();
  const bufferSize = ctx.sampleRate * 0.05;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 8000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(ctx.currentTime);
}

export function playClap() {
  const ctx = getAudioContext();
  // Multiple noise bursts for clap effect
  for (let i = 0; i < 3; i++) {
    const bufferSize = ctx.sampleRate * 0.02;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < bufferSize; j++) {
      data[j] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000;
    filter.Q.value = 3;
    const gain = ctx.createGain();
    const offset = i * 0.01;
    gain.gain.setValueAtTime(0, ctx.currentTime + offset);
    gain.gain.linearRampToValueAtTime(0.8, ctx.currentTime + offset + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + offset + 0.09);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(ctx.currentTime + offset);
  }
  // Tail noise
  const tailSize = ctx.sampleRate * 0.15;
  const tailBuffer = ctx.createBuffer(1, tailSize, ctx.sampleRate);
  const tailData = tailBuffer.getChannelData(0);
  for (let i = 0; i < tailSize; i++) {
    tailData[i] = Math.random() * 2 - 1;
  }
  const tailNoise = ctx.createBufferSource();
  tailNoise.buffer = tailBuffer;
  const tailFilter = ctx.createBiquadFilter();
  tailFilter.type = 'bandpass';
  tailFilter.frequency.value = 2000;
  tailFilter.Q.value = 3;
  const tailGain = ctx.createGain();
  tailGain.gain.setValueAtTime(0.6, ctx.currentTime + 0.03);
  tailGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
  tailNoise.connect(tailFilter);
  tailFilter.connect(tailGain);
  tailGain.connect(ctx.destination);
  tailNoise.start(ctx.currentTime + 0.03);
}

export const INSTRUMENTS = ['kick', 'snare', 'openHiHat', 'closedHiHat', 'clap'] as const;
export type InstrumentName = typeof INSTRUMENTS[number];

export const INSTRUMENT_LABELS: Record<InstrumentName, string> = {
  kick: 'Kick',
  snare: 'Snare',
  openHiHat: 'Open Hi-hat',
  closedHiHat: 'Closed Hi-hat',
  clap: 'Clap',
};

const playFunctions: Record<InstrumentName, () => void> = {
  kick: playKick,
  snare: playSnare,
  openHiHat: playOpenHiHat,
  closedHiHat: playClosedHiHat,
  clap: playClap,
};

export function playInstrument(name: InstrumentName) {
  playFunctions[name]();
}

export const STEPS = 16;

export type Pattern = Record<InstrumentName, boolean[]>;

export function createEmptyPattern(): Pattern {
  const pattern: Partial<Pattern> = {};
  for (const inst of INSTRUMENTS) {
    pattern[inst] = new Array(STEPS).fill(false);
  }
  return pattern as Pattern;
}
