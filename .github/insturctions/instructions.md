# Virus-Inspired Web Synth — Setup Instructions

## Goal
Build and run the Virus-inspired web synth as a **front-end-only** web application using **React 19** and **Vite**.

## Important constraint
Do **not** use **Tailwind CSS** in this project.

Tailwind is intentionally excluded because it can introduce unnecessary setup friction, version mismatches, configuration issues, and styling overhead for this project. Use one of these instead:

- plain CSS
- CSS Modules
- styled-components
- vanilla inline styles where appropriate

If a generated example includes Tailwind classes, convert them to standard CSS before using the code.

---

## Recommended stack

- React 19
- Vite
- TypeScript
- Web Audio API
- Framer Motion
- Lucide React icons
- Standard CSS or CSS Modules

---

## 1. Scaffold the project

Run the following command:

```bash
npm create vite@latest virus-web-synth
```

Choose these options:

- **Framework**: React
- **Variant**: TypeScript

Then enter the project folder:

```bash
cd virus-web-synth
```

Install dependencies:

```bash
npm install
```

---

## 2. Install only the needed packages

Install animation and icons:

```bash
npm install framer-motion lucide-react
```

Do not install Tailwind.

Do not run any Tailwind init commands.

---

## 3. Keep the styling simple

Use regular CSS.

Recommended structure:

```text
src/
  App.tsx
  main.tsx
  index.css
  components/
  synth/
```

Suggested CSS approach:

- `index.css` for global styles, reset, layout, theme colors
- optional component-specific CSS files for synth sections
- keep panel styling, knobs, keyboard, and layout in plain CSS classes

---

## 4. App entry point

Your `src/main.tsx` should look like this:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## 5. Styling rule for generated code

If code is generated for this project, follow these rules:

1. Do not use Tailwind classes.
2. Do not use `className` values full of utility tokens.
3. Prefer semantic class names such as:
   - `synth-shell`
   - `panel`
   - `panel-title`
   - `knob`
   - `keyboard`
   - `preset-bar`
4. Put visual styling in CSS files.
5. Keep the React code focused on behavior and state.

---

## 6. Audio architecture

The synth should remain front-end only.

Use the **Web Audio API** for sound generation.

Typical signal flow:

```text
Oscillators + noise
→ mixer
→ filter
→ drive/saturation
→ amp envelope
→ delay/reverb
→ master output
```

Each played note can create a voice containing:

- oscillator 1
- oscillator 2
- optional sub oscillator
- optional noise source
- filter node
- amp gain node
- LFO routing
- panner

---

## 7. Project goals

The application should:

- resemble an Access Virus-style synthesizer visually
- remain clearly original and not claim to be an official emulation
- run entirely in the browser
- require no backend
- support local preset storage with `localStorage`
- work with mouse and computer keyboard input

---

## 8. Development commands

Start the dev server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

---

## 9. Non-goals

These are explicitly out of scope unless added later:

- backend API
- server-side rendering
- database
- user authentication
- Tailwind CSS

---

## 10. Future enhancements

Possible additions later:

- MIDI input support
- modulation matrix
- unison and hypersaw-style detune
- more authentic hardware-style layout
- preset bank import/export
- multi-part performance mode
- oscilloscope / analyzer display

---

## Final note

Whenever extending this project, preserve this rule:

**No Tailwind. Keep the stack lightweight and predictable.**

