# Virus Web Synth

A browser-based polyphonic synthesizer inspired by the Access Virus hardware, built with React 19, Vite, TypeScript, and the Web Audio API. No plugins or external audio dependencies — everything runs natively in the browser.

## Features

### Oscillators
- **2 independent oscillators** — sawtooth, square, triangle, sine waveforms
- Per-oscillator octave shift (−2 to +2) and fine detune (±100 cents)
- **Sub oscillator** (one octave below OSC 1, sine wave)
- **Noise generator** with independent level control

### Unison / Hypersaw
- Stack **1 to 9 oscillator voices** per OSC
- Each unison voice is symmetrically detuned and panned across the stereo field
- **Detune** — total spread in cents (0–100 c), distributed evenly across all voices
- **Stereo Spread** — fan-out width from center to hard pan (0–1)
- Gain is normalized by √N to keep perceived volume consistent regardless of voice count
- Detune updates in real time on held notes without retriggering

### Filter
- **3 filter types** — lowpass, highpass, bandpass (`BiquadFilterNode`)
- Cutoff (20–18 000 Hz), resonance (0–30), envelope amount, key tracking

### Envelopes
- Separate **ADSR envelopes** for amplitude and filter cutoff
- Filter envelope modulates cutoff above the base value

### LFO
- Rate (0.1–20 Hz), amount, **3 routing targets** — pitch, filter, amplitude

### FM Synthesis
- Dedicated FM modulator oscillator per voice (sine wave)
- **Ratio** (0.1–16×) and **amount** (modulation index β)
- Route FM to OSC 1, OSC 2, or both simultaneously
- Live ratio/amount updates on held notes

### Effects
- **Delay** — mix and time controls, with feedback
- **Reverb** — mix control (algorithmically generated impulse response)
- **Drive** — waveshaper distortion with 4× oversampling
- **Stereo Spread** — global stereo width

### Global
- Master volume
- Max polyphony (1–16 voices)
- Glide time (portamento)

### Keyboard & Input
- **61-key virtual keyboard** (C2–C7) with mouse drag support across keys
- **Computer keyboard mapping** — play notes with QWERTY keys  
  (`A W S E D F T G Y H U J K O L P ;` ...)

### Presets
- 8 **built-in presets**: Init Patch, Dark Pad, Acid Lead, Glass Keys, DX Bell, FM Bass, Hypersaw Lead, Supersaw Pad
- **Save / load / delete** user presets, persisted to `localStorage`

---

## Getting Started

### Requirements
- Node.js 18+
- A modern browser with Web Audio API support (Chrome, Firefox, Edge, Safari)

### Install & run

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:5173` (or the next available port).

### Build for production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
src/
├── synth/
│   ├── types.ts          # All TypeScript interfaces (SynthParams, UnisonParams, etc.)
│   ├── presets.ts        # Built-in presets + localStorage load/save
│   ├── voice.ts          # Per-note Web Audio node graph — createVoice / releaseVoice
│   └── audioEngine.ts    # AudioEngine class — polyphony, FX chain, live param updates
├── components/
│   ├── Knob.tsx          # Draggable rotary knob (mouse + scroll wheel)
│   ├── ToggleButton.tsx  # Illuminated toggle button
│   ├── SelectButtons.tsx # Multi-option selector (waveform, filter type, etc.)
│   ├── Keyboard.tsx      # 61-key virtual piano keyboard
│   └── Panel.tsx         # Labelled UI panel wrapper
├── App.tsx               # Main UI — all panels wired to synth engine
├── index.css             # Dark hardware aesthetic, CSS custom properties
└── main.tsx              # React entry point
```

---

## Audio Architecture

```
[OSC 1 × N voices]  [OSC 2 × N voices]
    (unison pan)        (unison pan)
         └──────┬───────────┘
              [Sub OSC]  [Noise]
                      │
              [BiquadFilter]  ← filter envelope + LFO
                      │
                [Amp ADSR]
                      │
              [StereoPanner]
                      │
            [VoiceDestination]
                      │
               [WaveShaper]  ← drive
               /         \
          [DryGain]   [DelayNode] → [DelayFeedback]
                \         /          [ReverbConvolver]
                  [MasterGain]
                       │
                ctx.destination
```

Each note spawns its own subgraph. A global `OscillatorNode` LFO feeds into each new voice at spawn time.

---

## Keyboard Mapping

| Key | Note |
|-----|------|
| A   | C4   |
| W   | C#4  |
| S   | D4   |
| E   | D#4  |
| D   | E4   |
| F   | F4   |
| T   | F#4  |
| G   | G4   |
| Y   | G#4  |
| H   | A4   |
| U   | A#4  |
| J   | B4   |
| K   | C5   |
| O   | C#5  |
| L   | D5   |
| P   | D#5  |
| ;   | E5   |

---

## Tech Stack

| Tool | Version |
|------|---------|
| React | 19 |
| TypeScript | ~5.6 |
| Vite | 6 |
| Web Audio API | native |
| framer-motion | 11 |
| lucide-react | 0.460 |

---

## License

MIT
