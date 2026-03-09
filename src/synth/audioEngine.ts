import type { SynthParams } from './types';
import { createVoice, releaseVoice, createNoiseBuffer, noteToFreq, unisonDetuneOffset } from './voice';
import type { VoiceNodes } from './voice';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private voices = new Map<number, VoiceNodes>();
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayMix: GainNode | null = null;
  private reverbConvolver: ConvolverNode | null = null;
  private reverbMix: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private lfoNode: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private waveshaper: WaveShaperNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private voiceDestination: GainNode | null = null;
  private powered = false;
  private params: SynthParams | null = null;

  powerOn(params: SynthParams): void {
    if (this.powered) return;
    this.ctx = new AudioContext();
    // Explicitly resume within the user-gesture window to satisfy autoplay policy
    this.ctx.resume().catch(() => {});
    this.params = params;
    this._buildGraph(params);
    this.powered = true;
  }

  powerOff(): void {
    if (!this.powered || !this.ctx) return;
    this.voices.forEach((v, midi) => this._release(midi, v));
    this.voices.clear();
    this.lfoNode?.stop();
    this.ctx.close();
    this.ctx = null;
    this.powered = false;
  }

  get isOn(): boolean {
    return this.powered;
  }

  private _buildGraph(params: SynthParams): void {
    const ctx = this.ctx!;

    // Master
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = params.global.masterVolume;

    // Waveshaper for drive
    this.waveshaper = ctx.createWaveShaper();
    this.waveshaper.curve = this._makeDistortionCurve(params.fx.driveAmount * 200);
    this.waveshaper.oversample = '4x';

    // Delay
    this.delayNode = ctx.createDelay(5);
    this.delayNode.delayTime.value = params.fx.delayTime;
    this.delayFeedback = ctx.createGain();
    this.delayFeedback.gain.value = 0.35;
    this.delayMix = ctx.createGain();
    this.delayMix.gain.value = params.fx.delayMix;

    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayMix);
    this.delayMix.connect(this.masterGain);

    // Reverb (impulse response)
    this.reverbConvolver = ctx.createConvolver();
    this.reverbConvolver.buffer = this._makeImpulseResponse(2.5, 2.0);
    this.reverbMix = ctx.createGain();
    this.reverbMix.gain.value = params.fx.reverbMix;
    this.reverbConvolver.connect(this.reverbMix);
    this.reverbMix.connect(this.masterGain);

    // Dry path
    this.dryGain = ctx.createGain();
    this.dryGain.gain.value = 1;
    this.dryGain.connect(this.masterGain);

    // Voice destination node (voices feed into here)
    this.voiceDestination = ctx.createGain();
    this.voiceDestination.gain.value = 1;
    this.voiceDestination.connect(this.waveshaper);
    this.waveshaper.connect(this.dryGain);
    this.waveshaper.connect(this.delayNode);
    this.waveshaper.connect(this.reverbConvolver);

    this.masterGain.connect(ctx.destination);

    // LFO
    this.lfoNode = ctx.createOscillator();
    this.lfoNode.type = 'sine';
    this.lfoNode.frequency.value = params.lfo.rate;
    this.lfoGain = ctx.createGain();
    this.lfoGain.gain.value = params.lfo.amount;
    this.lfoNode.connect(this.lfoGain);
    this.lfoNode.start();

    // Noise buffer (shared)
    this.noiseBuffer = createNoiseBuffer(ctx);
  }

  noteOn(midi: number): void {
    if (!this.ctx || !this.powered || !this.params || !this.voiceDestination || !this.lfoNode || !this.lfoGain || !this.noiseBuffer) return;

    if (this.ctx.state !== 'running') {
      // Resume first, then create the voice so ctx.currentTime is valid
      this.ctx.resume().then(() => this._spawnVoice(midi)).catch(() => {});
    } else {
      this._spawnVoice(midi);
    }
  }

  private _spawnVoice(midi: number): void {
    if (!this.ctx || !this.params || !this.voiceDestination || !this.lfoNode || !this.lfoGain || !this.noiseBuffer) return;

    // Steal oldest voice if at capacity
    if (this.voices.size >= this.params.global.maxVoices) {
      const [oldestMidi] = this.voices.keys();
      const oldest = this.voices.get(oldestMidi)!;
      this._release(oldestMidi, oldest);
    }

    if (this.voices.has(midi)) {
      const existing = this.voices.get(midi)!;
      this._release(midi, existing);
    }

    const voice = createVoice(
      this.ctx,
      midi,
      this.params,
      this.voiceDestination,
      this.noiseBuffer,
      this.lfoNode,
      this.lfoGain,
    );
    this.voices.set(midi, voice);
  }

  noteOff(midi: number): void {
    const voice = this.voices.get(midi);
    if (!voice || !this.ctx) return;
    this._release(midi, voice);
  }

  private _release(midi: number, voice: VoiceNodes): void {
    if (!this.ctx || !this.params) return;
    const release = this.params.ampEnv.release;
    releaseVoice(this.ctx, voice, release);
    this.voices.delete(midi);
  }

  updateParams(params: SynthParams): void {
    this.params = params;
    if (!this.ctx || !this.powered) return;

    const now = this.ctx.currentTime;

    this.masterGain!.gain.setTargetAtTime(params.global.masterVolume, now, 0.01);
    this.delayNode!.delayTime.setTargetAtTime(params.fx.delayTime, now, 0.05);
    this.delayMix!.gain.setTargetAtTime(params.fx.delayMix, now, 0.05);
    this.reverbMix!.gain.setTargetAtTime(params.fx.reverbMix, now, 0.05);
    this.waveshaper!.curve = this._makeDistortionCurve(params.fx.driveAmount * 200);
    this.lfoNode!.frequency.setTargetAtTime(params.lfo.rate, now, 0.01);
    this.lfoGain!.gain.setTargetAtTime(params.lfo.amount, now, 0.01);

    // Update all currently playing voices
    this.voices.forEach((voice) => {
      voice.filter.type = params.filter.type;
      voice.filter.frequency.setTargetAtTime(params.filter.cutoff, now, 0.01);
      voice.filter.Q.setTargetAtTime(params.filter.resonance, now, 0.01);
      // Normalize gain by active unison voice count
      voice.osc1Gain.gain.setTargetAtTime(params.mixer.osc1Level / Math.sqrt(voice.osc1Voices.length), now, 0.01);
      voice.osc2Gain.gain.setTargetAtTime(params.mixer.osc2Level / Math.sqrt(voice.osc2Voices.length), now, 0.01);
      voice.subGain.gain.setTargetAtTime(params.mixer.subEnabled ? params.mixer.subLevel : 0, now, 0.01);
      voice.noiseGain.gain.setTargetAtTime(params.mixer.noiseLevel, now, 0.01);

      // Live unison detune update (spread changes take effect immediately on held notes)
      voice.osc1Voices.forEach((osc, i) => {
        osc.detune.setTargetAtTime(
          params.osc1.detune + unisonDetuneOffset(i, voice.osc1Voices.length, params.unison.detune),
          now, 0.01,
        );
      });
      voice.osc2Voices.forEach((osc, i) => {
        osc.detune.setTargetAtTime(
          params.osc2.detune + unisonDetuneOffset(i, voice.osc2Voices.length, params.unison.detune),
          now, 0.01,
        );
      });

      // FM live update: recalculate per-voice since each carrier freq differs
      if (voice.fmGain) {
        if (params.fm.enabled && params.fm.amount > 0) {
          const carrierFreq = noteToFreq(voice.midi) * Math.pow(2, params.osc1.octave);
          const modFreq = carrierFreq * params.fm.ratio;
          if (voice.fmMod) voice.fmMod.frequency.setTargetAtTime(modFreq, now, 0.01);
          voice.fmGain.gain.setTargetAtTime(params.fm.amount * modFreq, now, 0.01);
        } else {
          voice.fmGain.gain.setTargetAtTime(0, now, 0.01);
        }
      }
    });
  }

  private _makeDistortionCurve(amount: number) {
    const n = 256;
    const buffer: ArrayBuffer = new ArrayBuffer(n * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = amount === 0
        ? x
        : ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  private _makeImpulseResponse(duration: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * duration;
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let c = 0; c < 2; c++) {
      const channel = impulse.getChannelData(c);
      for (let i = 0; i < length; i++) {
        channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  getActiveNotes(): Set<number> {
    return new Set(this.voices.keys());
  }
}

export const audioEngine = new AudioEngine();
