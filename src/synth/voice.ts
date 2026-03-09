import type { SynthParams } from './types';

// Map note name + octave to MIDI note number
export function noteToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Returns the detune offset (in cents) for unison voice index i out of n,
 * symmetrically spread over ±spread cents.
 */
export function unisonDetuneOffset(i: number, n: number, spread: number): number {
  if (n <= 1) return 0;
  // Maps i from 0..n-1 → -spread..+spread
  return ((i - (n - 1) / 2) / ((n - 1) / 2)) * spread;
}

/**
 * Returns the stereo pan position for unison voice index i out of n,
 * symmetrically spread over ±stereoSpread.
 */
export function unisonPanPosition(i: number, n: number, spread: number): number {
  if (n <= 1) return 0;
  return ((i - (n - 1) / 2) / ((n - 1) / 2)) * spread;
}

export interface VoiceNodes {
  osc1Voices: OscillatorNode[];
  osc2Voices: OscillatorNode[];
  sub: OscillatorNode | null;
  noise: AudioBufferSourceNode | null;
  osc1Gain: GainNode;
  osc2Gain: GainNode;
  subGain: GainNode;
  noiseGain: GainNode;
  filter: BiquadFilterNode;
  ampGain: GainNode;
  panner: StereoPannerNode;
  fmMod: OscillatorNode | null;
  fmGain: GainNode | null;
  midi: number;
  startTime: number;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function createVoice(
  ctx: AudioContext,
  midi: number,
  params: SynthParams,
  destination: AudioNode,
  noiseBuffer: AudioBuffer,
  lfoNode: OscillatorNode,
  lfoGain: GainNode,
): VoiceNodes {
  const freq = noteToFreq(midi);
  const now = ctx.currentTime;
  const { voices: uVoices, detune: uDetune, stereoSpread: uSpread } = params.unison;

  // --- Oscillator 1 (unison stack) ---
  const osc1Voices: OscillatorNode[] = [];
  const osc1Gain = ctx.createGain();
  // Normalize gain by sqrt(voices) to prevent volume blow-up
  osc1Gain.gain.value = params.mixer.osc1Level / Math.sqrt(uVoices);
  for (let i = 0; i < uVoices; i++) {
    const osc = ctx.createOscillator();
    osc.type = params.osc1.waveform;
    osc.frequency.value = freq * Math.pow(2, params.osc1.octave);
    osc.detune.value = params.osc1.detune + unisonDetuneOffset(i, uVoices, uDetune);
    const uPanner = ctx.createStereoPanner();
    uPanner.pan.value = unisonPanPosition(i, uVoices, uSpread);
    osc.connect(uPanner);
    uPanner.connect(osc1Gain);
    osc1Voices.push(osc);
  }

  // --- Oscillator 2 (unison stack) ---
  const osc2Voices: OscillatorNode[] = [];
  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = params.mixer.osc2Level / Math.sqrt(uVoices);
  for (let i = 0; i < uVoices; i++) {
    const osc = ctx.createOscillator();
    osc.type = params.osc2.waveform;
    osc.frequency.value = freq * Math.pow(2, params.osc2.octave);
    osc.detune.value = params.osc2.detune + unisonDetuneOffset(i, uVoices, uDetune);
    const uPanner = ctx.createStereoPanner();
    uPanner.pan.value = unisonPanPosition(i, uVoices, uSpread);
    osc.connect(uPanner);
    uPanner.connect(osc2Gain);
    osc2Voices.push(osc);
  }

  // --- Sub oscillator (1 octave below osc1) ---
  const subGain = ctx.createGain();
  subGain.gain.value = params.mixer.subEnabled ? params.mixer.subLevel : 0;
  let sub: OscillatorNode | null = null;
  if (params.mixer.subEnabled) {
    sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = (freq * Math.pow(2, params.osc1.octave)) / 2;
    sub.connect(subGain);
  }

  // --- Noise ---
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = params.mixer.noiseLevel;
  let noise: AudioBufferSourceNode | null = null;
  if (params.mixer.noiseLevel > 0) {
    noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    noise.connect(noiseGain);
  }

  // --- Filter ---
  const filter = ctx.createBiquadFilter();
  filter.type = params.filter.type;
  filter.frequency.value = params.filter.cutoff;
  filter.Q.value = params.filter.resonance;

  osc1Gain.connect(filter);
  osc2Gain.connect(filter);
  subGain.connect(filter);
  noiseGain.connect(filter);

  // --- FM modulator ---
  // Modulator freq = carrier * ratio. Gain = beta * modFreq = peak deviation in Hz (classic FM).
  let fmMod: OscillatorNode | null = null;
  let fmGain: GainNode | null = null;
  if (params.fm.enabled && params.fm.amount > 0) {
    const carrierFreq = freq * Math.pow(2, params.osc1.octave);
    const modFreq = carrierFreq * params.fm.ratio;
    fmMod = ctx.createOscillator();
    fmMod.type = 'sine';
    fmMod.frequency.value = modFreq;
    fmGain = ctx.createGain();
    fmGain.gain.value = params.fm.amount * modFreq;
    fmMod.connect(fmGain);
    // Connect to all unison copies
    if (params.fm.target === 'osc1' || params.fm.target === 'both') {
      osc1Voices.forEach(o => fmGain!.connect(o.frequency));
    }
    if (params.fm.target === 'osc2' || params.fm.target === 'both') {
      osc2Voices.forEach(o => fmGain!.connect(o.frequency));
    }
    fmMod.start(now);
  }

  // --- LFO routing ---
  const { lfo } = params;
  if (lfo.amount > 0) {
    if (lfo.target === 'pitch') {
      const pitchLfoGain = ctx.createGain();
      pitchLfoGain.gain.value = lfo.amount * 200; // cents
      lfoNode.connect(pitchLfoGain);
      // Connect to all unison copies
      osc1Voices.forEach(o => pitchLfoGain.connect(o.detune));
      osc2Voices.forEach(o => pitchLfoGain.connect(o.detune));
    } else if (lfo.target === 'filter') {
      const filterLfoGain = ctx.createGain();
      filterLfoGain.gain.value = lfo.amount * params.filter.cutoff * 0.5;
      lfoNode.connect(filterLfoGain);
      filterLfoGain.connect(filter.frequency);
    } else if (lfo.target === 'amp') {
      lfoGain.connect(filter); // uses main lfoGain
    }
  }

  // --- Amp envelope ---
  const ampGain = ctx.createGain();
  const { attack, decay, sustain } = params.ampEnv;
  ampGain.gain.setValueAtTime(0, now);
  ampGain.gain.linearRampToValueAtTime(1, now + attack);
  ampGain.gain.linearRampToValueAtTime(sustain, now + attack + decay);

  filter.connect(ampGain);

  // --- Filter envelope ---
  const baseCutoff = params.filter.cutoff;
  const envAmountHz = params.filter.envAmount * baseCutoff * 2;
  filter.frequency.setValueAtTime(baseCutoff, now);
  filter.frequency.linearRampToValueAtTime(baseCutoff + envAmountHz, now + params.filterEnv.attack);
  filter.frequency.linearRampToValueAtTime(
    baseCutoff + envAmountHz * params.filterEnv.sustain,
    now + params.filterEnv.attack + params.filterEnv.decay,
  );

  // --- Panner (centered; unison voices handle stereo spread internally) ---
  const panner = ctx.createStereoPanner();
  panner.pan.value = 0;
  ampGain.connect(panner);
  panner.connect(destination);

  // Start oscillators
  osc1Voices.forEach(o => o.start(now));
  osc2Voices.forEach(o => o.start(now));
  sub?.start(now);
  noise?.start(now);

  return { osc1Voices, osc2Voices, sub, noise, osc1Gain, osc2Gain, subGain, noiseGain, filter, ampGain, panner, fmMod, fmGain, midi, startTime: now };
}

export function releaseVoice(ctx: AudioContext, voice: VoiceNodes, release: number): void {
  const now = ctx.currentTime;
  voice.ampGain.gain.cancelScheduledValues(now);
  voice.ampGain.gain.setValueAtTime(voice.ampGain.gain.value, now);
  voice.ampGain.gain.linearRampToValueAtTime(0, now + release);

  const stopAt = now + release + 0.05;
  voice.osc1Voices.forEach(o => o.stop(stopAt));
  voice.osc2Voices.forEach(o => o.stop(stopAt));
  voice.sub?.stop(stopAt);
  voice.noise?.stop(stopAt);
  voice.fmMod?.stop(stopAt);
}

export { createNoiseBuffer };
