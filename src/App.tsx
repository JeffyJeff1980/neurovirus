import { useState, useCallback, useEffect, useRef } from 'react';
import Panel from './components/Panel';
import Knob from './components/Knob';
import ToggleButton from './components/ToggleButton';
import SelectButtons from './components/SelectButtons';
import Keyboard from './components/Keyboard';
import { audioEngine } from './synth/audioEngine';
import { DEFAULT_PARAMS, BUILT_IN_PRESETS, loadUserPresets, saveUserPresets } from './synth/presets';
import type { SynthParams, WaveformType, FilterType, LfoTarget, FmTarget, Preset } from './synth/types';

const WAVEFORMS: WaveformType[] = ['sawtooth', 'square', 'triangle', 'sine'];
const FILTER_TYPES: FilterType[] = ['lowpass', 'highpass', 'bandpass'];
const LFO_TARGETS: LfoTarget[] = ['pitch', 'filter', 'amp'];
const FM_TARGETS: FmTarget[] = ['osc1', 'osc2', 'both'];

export default function App() {
  const [powered, setPowered] = useState(false);
  const [params, setParams] = useState<SynthParams>(DEFAULT_PARAMS);
  const [activeNotes, setActiveNotes] = useState<Set<number>>(new Set());
  const [userPresets, setUserPresets] = useState<Preset[]>(() => loadUserPresets());
  const [presetName, setPresetName] = useState('');
  const activeNotesRef = useRef<Set<number>>(new Set());

  const allPresets = [...BUILT_IN_PRESETS, ...userPresets];

  // Sync params to engine on change
  useEffect(() => {
    if (powered) {
      audioEngine.updateParams(params);
    }
  }, [params, powered]);

  const setParam = useCallback(<K extends keyof SynthParams>(section: K, update: Partial<SynthParams[K]>) => {
    setParams(prev => ({
      ...prev,
      [section]: { ...(prev[section] as object), ...update },
    }));
  }, []);

  const handlePower = () => {
    if (powered) {
      audioEngine.powerOff();
      setPowered(false);
      setActiveNotes(new Set());
      activeNotesRef.current = new Set();
    } else {
      audioEngine.powerOn(params);
      setPowered(true);
    }
  };

  const handleNoteOn = useCallback((midi: number) => {
    if (!audioEngine.isOn) return;
    audioEngine.noteOn(midi);
    activeNotesRef.current = new Set([...activeNotesRef.current, midi]);
    setActiveNotes(new Set(activeNotesRef.current));
  }, []);

  const handleNoteOff = useCallback((midi: number) => {
    audioEngine.noteOff(midi);
    activeNotesRef.current.delete(midi);
    setActiveNotes(new Set(activeNotesRef.current));
  }, []);

  const loadPreset = (preset: Preset) => {
    setParams(preset.params);
    if (powered) audioEngine.updateParams(preset.params);
  };

  const savePreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const newPreset: Preset = { name, params };
    const updated = [...userPresets.filter(p => p.name !== name), newPreset];
    setUserPresets(updated);
    saveUserPresets(updated);
    setPresetName('');
  };

  const deletePreset = (name: string) => {
    const updated = userPresets.filter(p => p.name !== name);
    setUserPresets(updated);
    saveUserPresets(updated);
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-brand">
          <span className="brand-name">NEUROVIRUS</span>
          <span className="brand-model">Web Synth</span>
        </div>

        <div className="display-screen">
          <div className="display-line display-line--main">
            {powered ? `VOICES: ${activeNotes.size}` : 'STANDBY'}
          </div>
          <div className="display-line display-line--sub">
            {powered ? 'AUDIO ON' : 'POWER OFF'}
          </div>
        </div>

        <div className="top-bar-controls">
          <button
            className={`power-btn${powered ? ' power-btn--on' : ''}`}
            onClick={handlePower}
            type="button"
          >
            {powered ? 'POWER ON' : 'POWER OFF'}
          </button>
        </div>
      </header>

      {/* Main Synth Shell */}
      <main className="synth-shell">
        {/* Row 1: Oscillators + Mixer + Filter */}
        <div className="synth-row">
          {/* OSC 1 */}
          <Panel title="OSC 1">
            <div className="panel-row">
              <SelectButtons<WaveformType>
                options={WAVEFORMS}
                value={params.osc1.waveform}
                onChange={v => setParam('osc1', { waveform: v })}
              />
            </div>
            <div className="panel-row">
              <Knob label="OCT" value={params.osc1.octave} min={-2} max={2} step={1} decimals={0}
                onChange={v => setParam('osc1', { octave: v })} />
              <Knob label="DETUNE" value={params.osc1.detune} min={-100} max={100} step={1} decimals={0} unit=" c"
                onChange={v => setParam('osc1', { detune: v })} />
              <Knob label="LEVEL" value={params.osc1.level} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('osc1', { level: v })} />
            </div>
          </Panel>

          {/* OSC 2 */}
          <Panel title="OSC 2">
            <div className="panel-row">
              <SelectButtons<WaveformType>
                options={WAVEFORMS}
                value={params.osc2.waveform}
                onChange={v => setParam('osc2', { waveform: v })}
              />
            </div>
            <div className="panel-row">
              <Knob label="OCT" value={params.osc2.octave} min={-2} max={2} step={1} decimals={0}
                onChange={v => setParam('osc2', { octave: v })} />
              <Knob label="DETUNE" value={params.osc2.detune} min={-100} max={100} step={1} decimals={0} unit=" c"
                onChange={v => setParam('osc2', { detune: v })} />
              <Knob label="LEVEL" value={params.osc2.level} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('osc2', { level: v })} />
            </div>
          </Panel>

          {/* Mixer */}
          <Panel title="MIXER">
            <div className="panel-row">
              <Knob label="OSC1" value={params.mixer.osc1Level} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('mixer', { osc1Level: v })} />
              <Knob label="OSC2" value={params.mixer.osc2Level} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('mixer', { osc2Level: v })} />
              <Knob label="NOISE" value={params.mixer.noiseLevel} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('mixer', { noiseLevel: v })} />
            </div>
            <div className="panel-row">
              <ToggleButton label="SUB" active={params.mixer.subEnabled}
                onToggle={() => setParam('mixer', { subEnabled: !params.mixer.subEnabled })} />
              <Knob label="SUB LVL" value={params.mixer.subLevel} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('mixer', { subLevel: v })} />
            </div>
          </Panel>

          {/* FM Modulation */}
          <Panel title="FM MOD">
            <div className="panel-row">
              <ToggleButton label="FM ON" active={params.fm.enabled}
                onToggle={() => setParam('fm', { enabled: !params.fm.enabled })} />
            </div>
            <div className="panel-row">
              <Knob label="RATIO" value={params.fm.ratio} min={0.1} max={16} step={0.1} decimals={1}
                onChange={v => setParam('fm', { ratio: v })} />
              <Knob label="AMOUNT" value={params.fm.amount} min={0} max={20} step={0.1} decimals={1}
                onChange={v => setParam('fm', { amount: v })} />
            </div>
            <div className="panel-row">
              <SelectButtons<FmTarget>
                options={FM_TARGETS}
                value={params.fm.target}
                onChange={v => setParam('fm', { target: v })}
              />
            </div>
          </Panel>

          {/* Unison / Hypersaw */}
          <Panel title="UNISON">
            <div className="panel-row">
              <Knob label="VOICES" value={params.unison.voices} min={1} max={9} step={1} decimals={0}
                onChange={v => setParam('unison', { voices: Math.round(v) })} />
              <Knob label="DETUNE" value={params.unison.detune} min={0} max={100} step={0.5} decimals={1} unit=" c"
                onChange={v => setParam('unison', { detune: v })} />
              <Knob label="SPREAD" value={params.unison.stereoSpread} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('unison', { stereoSpread: v })} />
            </div>
          </Panel>

          {/* Filter */}
          <Panel title="FILTER">
            <div className="panel-row">
              <SelectButtons<FilterType>
                options={FILTER_TYPES}
                value={params.filter.type}
                onChange={v => setParam('filter', { type: v })}
              />
            </div>
            <div className="panel-row">
              <Knob label="CUTOFF" value={params.filter.cutoff} min={20} max={18000} step={1} decimals={0} unit=" Hz"
                onChange={v => setParam('filter', { cutoff: v })} />
              <Knob label="RES" value={params.filter.resonance} min={0} max={30} step={0.1} decimals={1}
                onChange={v => setParam('filter', { resonance: v })} />
            </div>
            <div className="panel-row">
              <Knob label="ENV AMT" value={params.filter.envAmount} min={-1} max={1} step={0.01} decimals={2}
                onChange={v => setParam('filter', { envAmount: v })} />
              <Knob label="KEY TRK" value={params.filter.keyTracking} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('filter', { keyTracking: v })} />
            </div>
          </Panel>
        </div>

        {/* Row 2: Envelopes + LFO + FX + Global */}
        <div className="synth-row">
          {/* Amp Envelope */}
          <Panel title="AMP ENV">
            <div className="panel-row">
              <Knob label="A" value={params.ampEnv.attack} min={0.001} max={5} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('ampEnv', { attack: v })} />
              <Knob label="D" value={params.ampEnv.decay} min={0.001} max={5} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('ampEnv', { decay: v })} />
              <Knob label="S" value={params.ampEnv.sustain} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('ampEnv', { sustain: v })} />
              <Knob label="R" value={params.ampEnv.release} min={0.001} max={10} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('ampEnv', { release: v })} />
            </div>
          </Panel>

          {/* Filter Envelope */}
          <Panel title="FILTER ENV">
            <div className="panel-row">
              <Knob label="A" value={params.filterEnv.attack} min={0.001} max={5} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('filterEnv', { attack: v })} />
              <Knob label="D" value={params.filterEnv.decay} min={0.001} max={5} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('filterEnv', { decay: v })} />
              <Knob label="S" value={params.filterEnv.sustain} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('filterEnv', { sustain: v })} />
              <Knob label="R" value={params.filterEnv.release} min={0.001} max={10} step={0.001} decimals={3} unit="s"
                onChange={v => setParam('filterEnv', { release: v })} />
            </div>
          </Panel>

          {/* LFO */}
          <Panel title="LFO">
            <div className="panel-row">
              <Knob label="RATE" value={params.lfo.rate} min={0.1} max={20} step={0.1} decimals={1} unit=" Hz"
                onChange={v => setParam('lfo', { rate: v })} />
              <Knob label="AMT" value={params.lfo.amount} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('lfo', { amount: v })} />
            </div>
            <div className="panel-row">
              <SelectButtons<LfoTarget>
                options={LFO_TARGETS}
                value={params.lfo.target}
                onChange={v => setParam('lfo', { target: v })}
              />
            </div>
          </Panel>

          {/* FX */}
          <Panel title="FX">
            <div className="panel-row">
              <Knob label="DLY MIX" value={params.fx.delayMix} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('fx', { delayMix: v })} />
              <Knob label="DLY TIME" value={params.fx.delayTime} min={0.01} max={2} step={0.01} decimals={2} unit="s"
                onChange={v => setParam('fx', { delayTime: v })} />
            </div>
            <div className="panel-row">
              <Knob label="REV MIX" value={params.fx.reverbMix} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('fx', { reverbMix: v })} />
              <Knob label="DRIVE" value={params.fx.driveAmount} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('fx', { driveAmount: v })} />
              <Knob label="SPREAD" value={params.fx.stereoSpread} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('fx', { stereoSpread: v })} />
            </div>
          </Panel>

          {/* Global */}
          <Panel title="GLOBAL">
            <div className="panel-row">
              <Knob label="VOL" value={params.global.masterVolume} min={0} max={1} step={0.01} decimals={2}
                onChange={v => setParam('global', { masterVolume: v })} />
              <Knob label="VOICES" value={params.global.maxVoices} min={1} max={16} step={1} decimals={0}
                onChange={v => setParam('global', { maxVoices: v })} />
              <Knob label="GLIDE" value={params.global.glide} min={0} max={2} step={0.01} decimals={2} unit="s"
                onChange={v => setParam('global', { glide: v })} />
            </div>
          </Panel>
        </div>

        {/* Preset Browser */}
        <div className="preset-browser">
          <div className="preset-browser-title">PRESETS</div>
          <div className="preset-list">
            {allPresets.map((p) => (
              <div key={p.name} className="preset-item">
                <button className="preset-load-btn" onClick={() => loadPreset(p)} type="button">
                  {p.name}
                </button>
                {userPresets.some(u => u.name === p.name) && (
                  <button className="preset-del-btn" onClick={() => deletePreset(p.name)} type="button" title="Delete preset">
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="preset-save-row">
            <input
              className="preset-name-input"
              type="text"
              placeholder="Preset name…"
              value={presetName}
              onChange={e => setPresetName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') savePreset(); }}
            />
            <button className="preset-save-btn" onClick={savePreset} type="button">SAVE</button>
          </div>
        </div>

        {/* Keyboard */}
        <Keyboard
          activeNotes={activeNotes}
          onNoteOn={handleNoteOn}
          onNoteOff={handleNoteOff}
        />
      </main>

      <footer className="synth-footer">
        <span>Keyboard: A–; keys · Shift+drag/scroll = fine · Click POWER to initialize audio</span>
      </footer>
    </div>
  );
}
