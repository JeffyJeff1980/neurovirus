// ---------------------------------------------------------------------------
// Synth parameter types
// ---------------------------------------------------------------------------

export type WaveformType = 'sawtooth' | 'square' | 'triangle' | 'sine';
export type FilterType = 'lowpass' | 'highpass' | 'bandpass';
export type LfoTarget = 'pitch' | 'filter' | 'amp';
export type FmTarget = 'osc1' | 'osc2' | 'both';

export interface OscParams {
  waveform: WaveformType;
  octave: number;   // -2 .. +2
  detune: number;   // -100 .. +100 cents
  level: number;    // 0 .. 1
}

export interface MixerParams {
  osc1Level: number;
  osc2Level: number;
  subEnabled: boolean;
  subLevel: number;
  noiseLevel: number;
}

export interface FilterParams {
  type: FilterType;
  cutoff: number;      // 20 .. 18000 Hz
  resonance: number;   // 0 .. 30
  envAmount: number;   // -1 .. +1
  keyTracking: number; // 0 .. 1
}

export interface EnvelopeParams {
  attack: number;   // seconds
  decay: number;
  sustain: number;  // 0..1
  release: number;
}

export interface LfoParams {
  rate: number;    // 0.1 .. 20 Hz
  amount: number;  // 0 .. 1
  target: LfoTarget;
}

export interface FxParams {
  delayMix: number;
  delayTime: number; // seconds
  reverbMix: number;
  driveAmount: number;
  stereoSpread: number;
}

export interface FmParams {
  enabled: boolean;
  ratio: number;   // 0.1 .. 16  (modulator freq = carrier * ratio)
  amount: number;  // 0 .. 20    (modulation index β)
  target: FmTarget;
}

export interface UnisonParams {
  voices: number;      // 1 .. 9 (odd = symmetric detune)
  detune: number;      // 0 .. 100 cents total spread
  stereoSpread: number; // 0 .. 1
}

export interface GlobalParams {
  masterVolume: number; // 0..1
  maxVoices: number;    // 1..16
  glide: number;        // 0..2 seconds
}

export interface SynthParams {
  global: GlobalParams;
  osc1: OscParams;
  osc2: OscParams;
  mixer: MixerParams;
  filter: FilterParams;
  ampEnv: EnvelopeParams;
  filterEnv: EnvelopeParams;
  lfo: LfoParams;
  fx: FxParams;
  fm: FmParams;
  unison: UnisonParams;
}

export interface Preset {
  name: string;
  params: SynthParams;
}
