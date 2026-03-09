# Prompt — Build a Virus-Inspired Web Synth

Create a **front-end-only** web application that behaves like a **virtual analog synthesizer** with a visual interface inspired by the **Access Virus** hardware aesthetic.

## Core objective
Build an original browser-based synth that captures the **look, workflow, and control surface feel** of an Access Virus-style instrument, while remaining clearly **non-official** and **non-identical** in branding, DSP behavior, and proprietary implementation.

## Technical constraints
- Use **React 19**
- Use **Vite**
- Use **TypeScript**
- No backend
- No database
- No authentication
- No server-side rendering
- Use the **Web Audio API** for sound generation
- Store presets in **localStorage**
- Do **not** use **Tailwind CSS**
- Use **plain CSS**, **CSS Modules**, or **styled-components**
- Keep the project lightweight and easy to run locally

## Important styling rule
Do not use utility-first CSS frameworks.

Do not include Tailwind setup, Tailwind config, PostCSS Tailwind plugins, or Tailwind class-based markup.

All styling must be done with semantic CSS class names such as:
- `app-shell`
- `synth-shell`
- `top-bar`
- `panel`
- `panel-title`
- `knob`
- `knob-label`
- `display-screen`
- `keyboard`
- `preset-browser`

## Product description
The application should look like a dark, hardware-style synthesizer workstation with:
- a top status / preset bar
- grouped synthesis panels
- rotary knob controls
- switch / button controls
- a virtual piano keyboard
- a polished desktop-first layout
- a responsive fallback for smaller screens

The visual design should feel inspired by late 90s / 2000s virtual analog hardware, especially the Virus family, but it must not copy logos, exact labeling, or branding.

## Audio engine requirements
Implement a playable synth engine in the browser using the Web Audio API.

### Minimum sound architecture
- 2 oscillators
- sub oscillator
- noise source
- mixer stage
- multimode filter:
  - low-pass
  - high-pass
  - band-pass
- amp envelope (ADSR)
- filter envelope (ADSR)
- 1 LFO with routable target
- master output
- simple effects:
  - delay
  - reverb or space effect
  - optional saturation / drive
- polyphony support

### Voice behavior
Each note should create a voice object or equivalent structure containing the nodes needed for that note, for example:
- oscillator 1
- oscillator 2
- optional sub oscillator
- optional noise source
- filter node
- amp gain node
- modulation nodes
- stereo panner
- cleanup / release handling

Implement proper note-on and note-off handling and clean up nodes after release.

## Controls to expose in the UI
### Global
- master volume
- polyphony / max voices
- glide or portamento

### Oscillator section
For oscillator 1 and oscillator 2:
- waveform selection
- octave
- detune
- level

### Mixer section
- sub oscillator on/off
- sub level
- noise level

### Filter section
- filter type
- cutoff
- resonance
- envelope amount
- key tracking

### Envelope section
- amp ADSR
- filter ADSR

### LFO section
- rate
- amount
- target selection:
  - pitch
  - filter
  - amp

### FX section
- delay mix
- delay time
- reverb mix
- drive amount
- stereo spread or pan spread

## Interaction requirements
- clickable virtual keyboard
- computer keyboard mapping for note input
- power on / off behavior
- visible active-note feedback
- preset save / load / delete using localStorage
- several built-in starter presets such as:
  - Init Patch
  - Dark Pad
  - Acid Lead
  - Glass Keys

## UX requirements
- The interface should feel like a hardware synth, not like a generic web form
- Controls should be grouped into clear sections
- Knobs should look like knobs
- Buttons should look like hardware buttons
- The synth should be usable without reading much documentation
- Include small labels and compact panel headers
- Prioritize desktop usability while keeping the layout adaptable

## Code organization
Use a clean project structure such as:

```text
src/
  App.tsx
  main.tsx
  index.css
  components/
    Knob.tsx
    ToggleButton.tsx
    SelectButtons.tsx
    Keyboard.tsx
    Panel.tsx
  synth/
    audioEngine.ts
    voice.ts
    presets.ts
    types.ts
```

You may keep the first version simpler if needed, but structure the code so it can be expanded later.

## Implementation notes
- Prefer reusable React components for panels and controls
- Keep audio engine code separate from presentational UI where possible
- Avoid over-engineering, but do not collapse everything into one unreadable file
- Use semantic TypeScript types for synth state, presets, voices, and parameter groups
- Use React state for UI parameters
- Synchronize UI changes to the audio engine carefully
- Make sure the app runs with `npm install` and `npm run dev`

## Explicit non-goals
Do not implement:
- backend APIs
- cloud storage
- user accounts
- MIDI backend services
- exact Virus ROM / DSP emulation claims
- copied branding or trademarked product assets
- Tailwind CSS

## Deliverables
Generate all code required for a working Vite React application, including:
- `src/main.tsx`
- `src/App.tsx`
- CSS files
- reusable UI components
- synth engine files
- preset definitions
- keyboard mapping support

## Final instruction
Produce a complete, original, front-end-only web synth that is **Virus-inspired in interface and workflow**, but clearly an original implementation for the browser using **React 19**, **Vite**, **TypeScript**, **plain CSS**, and the **Web Audio API**.

