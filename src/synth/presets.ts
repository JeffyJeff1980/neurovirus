import type { SynthParams, Preset } from './types';

export const DEFAULT_PARAMS: SynthParams = {
  global: { masterVolume: 0.7, maxVoices: 8, glide: 0 },
  osc1: { waveform: 'sawtooth', octave: 0, detune: 0, level: 0.8 },
  osc2: { waveform: 'sawtooth', octave: 0, detune: 7, level: 0.5 },
  mixer: { osc1Level: 0.8, osc2Level: 0.5, subEnabled: false, subLevel: 0.3, noiseLevel: 0 },
  filter: { type: 'lowpass', cutoff: 3000, resonance: 4, envAmount: 0.4, keyTracking: 0.5 },
  ampEnv: { attack: 0.01, decay: 0.3, sustain: 0.7, release: 0.4 },
  filterEnv: { attack: 0.01, decay: 0.5, sustain: 0.3, release: 0.6 },
  lfo: { rate: 1.5, amount: 0.2, target: 'pitch' },
  fx: { delayMix: 0.2, delayTime: 0.375, reverbMix: 0.2, driveAmount: 0.0, stereoSpread: 0.5 },
  fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
  unison: { voices: 1, detune: 0, stereoSpread: 0.7 },
};

export const BUILT_IN_PRESETS: Preset[] = [
  {
    name: 'Init Patch',
    params: { ...DEFAULT_PARAMS },
  },
  {
    name: 'Dark Pad',
    params: {
      global: { masterVolume: 0.7, maxVoices: 8, glide: 0.1 },
      osc1: { waveform: 'sawtooth', octave: 0, detune: 0, level: 0.9 },
      osc2: { waveform: 'sawtooth', octave: 0, detune: 14, level: 0.8 },
      mixer: { osc1Level: 0.9, osc2Level: 0.8, subEnabled: true, subLevel: 0.4, noiseLevel: 0.05 },
      filter: { type: 'lowpass', cutoff: 800, resonance: 3, envAmount: 0.25, keyTracking: 0.4 },
      ampEnv: { attack: 1.2, decay: 0.8, sustain: 0.8, release: 2.0 },
      filterEnv: { attack: 1.5, decay: 1.0, sustain: 0.4, release: 2.5 },
      lfo: { rate: 0.4, amount: 0.12, target: 'pitch' },
      fx: { delayMix: 0.3, delayTime: 0.5, reverbMix: 0.55, driveAmount: 0.1, stereoSpread: 0.8 },
      fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
      unison: { voices: 3, detune: 18, stereoSpread: 0.85 },
    },
  },
  {
    name: 'Acid Lead',
    params: {
      global: { masterVolume: 0.75, maxVoices: 4, glide: 0.05 },
      osc1: { waveform: 'sawtooth', octave: 0, detune: 0, level: 1.0 },
      osc2: { waveform: 'square', octave: -1, detune: -5, level: 0.3 },
      mixer: { osc1Level: 1.0, osc2Level: 0.3, subEnabled: false, subLevel: 0, noiseLevel: 0 },
      filter: { type: 'lowpass', cutoff: 500, resonance: 18, envAmount: 0.85, keyTracking: 0.7 },
      ampEnv: { attack: 0.005, decay: 0.15, sustain: 0.5, release: 0.15 },
      filterEnv: { attack: 0.005, decay: 0.25, sustain: 0.0, release: 0.2 },
      lfo: { rate: 0.5, amount: 0.05, target: 'pitch' },
      fx: { delayMix: 0.15, delayTime: 0.25, reverbMix: 0.1, driveAmount: 0.4, stereoSpread: 0.2 },
      fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
      unison: { voices: 1, detune: 0, stereoSpread: 0.3 },
    },
  },
  {
    name: 'Glass Keys',
    params: {
      global: { masterVolume: 0.65, maxVoices: 12, glide: 0 },
      osc1: { waveform: 'triangle', octave: 1, detune: 0, level: 0.9 },
      osc2: { waveform: 'sine', octave: 2, detune: 3, level: 0.4 },
      mixer: { osc1Level: 0.9, osc2Level: 0.4, subEnabled: false, subLevel: 0, noiseLevel: 0.02 },
      filter: { type: 'lowpass', cutoff: 5000, resonance: 8, envAmount: 0.6, keyTracking: 0.8 },
      ampEnv: { attack: 0.005, decay: 0.5, sustain: 0.3, release: 0.8 },
      filterEnv: { attack: 0.01, decay: 0.4, sustain: 0.2, release: 0.6 },
      lfo: { rate: 5.0, amount: 0.03, target: 'pitch' },
      fx: { delayMix: 0.1, delayTime: 0.2, reverbMix: 0.35, driveAmount: 0.0, stereoSpread: 0.6 },
      fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
      unison: { voices: 1, detune: 0, stereoSpread: 0.5 },
    },
  },
  {
    name: 'DX Bell',
    params: {
      global: { masterVolume: 0.6, maxVoices: 12, glide: 0 },
      osc1: { waveform: 'sine', octave: 0, detune: 0, level: 1.0 },
      osc2: { waveform: 'sine', octave: 0, detune: 0, level: 0.0 },
      mixer: { osc1Level: 1.0, osc2Level: 0.0, subEnabled: false, subLevel: 0, noiseLevel: 0 },
      filter: { type: 'lowpass', cutoff: 18000, resonance: 0.5, envAmount: 0, keyTracking: 0 },
      ampEnv: { attack: 0.002, decay: 1.8, sustain: 0.0, release: 1.5 },
      filterEnv: { attack: 0.001, decay: 0.5, sustain: 0.0, release: 0.5 },
      lfo: { rate: 1.0, amount: 0, target: 'pitch' },
      fx: { delayMix: 0.1, delayTime: 0.3, reverbMix: 0.5, driveAmount: 0.0, stereoSpread: 0.6 },
      fm: { enabled: true, ratio: 3.5, amount: 8, target: 'osc1' },
      unison: { voices: 1, detune: 0, stereoSpread: 0.5 },
    },
  },
  {
    name: 'FM Bass',
    params: {
      global: { masterVolume: 0.8, maxVoices: 4, glide: 0.02 },
      osc1: { waveform: 'sine', octave: -1, detune: 0, level: 1.0 },
      osc2: { waveform: 'sine', octave: -1, detune: 0, level: 0.0 },
      mixer: { osc1Level: 1.0, osc2Level: 0.0, subEnabled: false, subLevel: 0, noiseLevel: 0 },
      filter: { type: 'lowpass', cutoff: 2200, resonance: 6, envAmount: 0.5, keyTracking: 0.3 },
      ampEnv: { attack: 0.005, decay: 0.4, sustain: 0.6, release: 0.25 },
      filterEnv: { attack: 0.005, decay: 0.35, sustain: 0.1, release: 0.3 },
      lfo: { rate: 1.0, amount: 0, target: 'pitch' },
      fx: { delayMix: 0.0, delayTime: 0.25, reverbMix: 0.05, driveAmount: 0.25, stereoSpread: 0.1 },
      fm: { enabled: true, ratio: 1, amount: 5, target: 'osc1' },
      unison: { voices: 1, detune: 0, stereoSpread: 0.2 },
    },
  },
  {
    name: 'Hypersaw Lead',
    params: {
      global: { masterVolume: 0.6, maxVoices: 6, glide: 0.03 },
      osc1: { waveform: 'sawtooth', octave: 0, detune: 0, level: 1.0 },
      osc2: { waveform: 'sawtooth', octave: 0, detune: 0, level: 0.7 },
      mixer: { osc1Level: 1.0, osc2Level: 0.7, subEnabled: false, subLevel: 0, noiseLevel: 0 },
      filter: { type: 'lowpass', cutoff: 4000, resonance: 5, envAmount: 0.3, keyTracking: 0.5 },
      ampEnv: { attack: 0.01, decay: 0.4, sustain: 0.7, release: 0.5 },
      filterEnv: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 0.6 },
      lfo: { rate: 0.8, amount: 0.08, target: 'pitch' },
      fx: { delayMix: 0.25, delayTime: 0.375, reverbMix: 0.2, driveAmount: 0.15, stereoSpread: 0.9 },
      fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
      unison: { voices: 7, detune: 35, stereoSpread: 0.95 },
    },
  },
  {
    name: 'Supersaw Pad',
    params: {
      global: { masterVolume: 0.55, maxVoices: 8, glide: 0.08 },
      osc1: { waveform: 'sawtooth', octave: 0, detune: 0, level: 1.0 },
      osc2: { waveform: 'sawtooth', octave: -1, detune: 0, level: 0.6 },
      mixer: { osc1Level: 1.0, osc2Level: 0.6, subEnabled: true, subLevel: 0.35, noiseLevel: 0.03 },
      filter: { type: 'lowpass', cutoff: 1200, resonance: 2, envAmount: 0.2, keyTracking: 0.4 },
      ampEnv: { attack: 0.8, decay: 1.0, sustain: 0.75, release: 2.5 },
      filterEnv: { attack: 1.2, decay: 1.5, sustain: 0.35, release: 3.0 },
      lfo: { rate: 0.3, amount: 0.1, target: 'pitch' },
      fx: { delayMix: 0.2, delayTime: 0.5, reverbMix: 0.65, driveAmount: 0.08, stereoSpread: 1.0 },
      fm: { enabled: false, ratio: 2, amount: 0, target: 'osc1' },
      unison: { voices: 7, detune: 25, stereoSpread: 1.0 },
    },
  },
];

const STORAGE_KEY = 'virus-web-synth-presets';

export function loadUserPresets(): Preset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Preset[];
  } catch {
    return [];
  }
}

export function saveUserPresets(presets: Preset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
}
