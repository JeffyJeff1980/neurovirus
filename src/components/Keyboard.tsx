import React, { useEffect, useCallback } from 'react';

// Starting from C2, 5 octaves = 60 keys
const START_MIDI = 36; // C2
const KEY_COUNT = 61;

const BLACK_NOTES = new Set([1, 3, 6, 8, 10]); // offsets within an octave

function isBlack(midi: number): boolean {
  return BLACK_NOTES.has((midi - START_MIDI) % 12);
}

// Map computer keyboard to MIDI
const KEYBOARD_MAP: Record<string, number> = {
  a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67,
  y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75,
  ';': 76,
};

interface KeyboardProps {
  activeNotes: Set<number>;
  onNoteOn: (midi: number) => void;
  onNoteOff: (midi: number) => void;
}

export default function Keyboard({ activeNotes, onNoteOn, onNoteOff }: KeyboardProps) {
  const keys: number[] = [];
  for (let i = 0; i < KEY_COUNT; i++) {
    keys.push(START_MIDI + i);
  }

  useEffect(() => {
    const pressed = new Set<string>();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.target instanceof HTMLInputElement) return;
      const midi = KEYBOARD_MAP[e.key.toLowerCase()];
      if (midi !== undefined && !pressed.has(e.key)) {
        pressed.add(e.key);
        onNoteOn(midi);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const midi = KEYBOARD_MAP[e.key.toLowerCase()];
      if (midi !== undefined) {
        pressed.delete(e.key);
        onNoteOff(midi);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onNoteOn, onNoteOff]);

  const handlePointerDown = useCallback((midi: number, e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    onNoteOn(midi);
  }, [onNoteOn]);

  const handlePointerUp = useCallback((midi: number, e: React.PointerEvent) => {
    (e.target as Element).releasePointerCapture(e.pointerId);
    onNoteOff(midi);
  }, [onNoteOff]);

  const whiteKeys = keys.filter(m => !isBlack(m));
  const blackKeys = keys.filter(m => isBlack(m));

  // Calculate position of each white key
  const whiteKeyMap = new Map<number, number>();
  let whiteIdx = 0;
  for (const midi of keys) {
    if (!isBlack(midi)) {
      whiteKeyMap.set(midi, whiteIdx++);
    }
  }

  // For each black key, find position between surrounding white keys
  const blackPositions = new Map<number, number>();
  for (const midi of blackKeys) {
    // The black key goes between midi-1 and midi+1 white keys
    const leftWhitePos = whiteKeyMap.get(midi - 1);
    if (leftWhitePos !== undefined) {
      blackPositions.set(midi, leftWhitePos + 0.65);
    }
  }

  const whiteWidth = 100 / whiteKeys.length;

  return (
    <div className="keyboard" aria-label="Piano keyboard">
      <div className="keyboard-inner">
        {whiteKeys.map((midi) => {
          const pos = whiteKeyMap.get(midi)!;
          return (
            <div
              key={midi}
              className={`key key--white${activeNotes.has(midi) ? ' key--active' : ''}`}
              style={{ left: `${pos * whiteWidth}%`, width: `${whiteWidth}%` }}
              onPointerDown={(e) => handlePointerDown(midi, e)}
              onPointerUp={(e) => handlePointerUp(midi, e)}
              onPointerLeave={(e) => { if (activeNotes.has(midi)) handlePointerUp(midi, e); }}
            />
          );
        })}
        {blackKeys.map((midi) => {
          const pos = blackPositions.get(midi);
          if (pos === undefined) return null;
          return (
            <div
              key={midi}
              className={`key key--black${activeNotes.has(midi) ? ' key--active' : ''}`}
              style={{ left: `${pos * whiteWidth}%`, width: `${whiteWidth * 0.6}%` }}
              onPointerDown={(e) => handlePointerDown(midi, e)}
              onPointerUp={(e) => handlePointerUp(midi, e)}
              onPointerLeave={(e) => { if (activeNotes.has(midi)) handlePointerUp(midi, e); }}
            />
          );
        })}
      </div>
    </div>
  );
}
