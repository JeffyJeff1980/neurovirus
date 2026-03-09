import React, { useRef, useCallback } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  decimals?: number;
  unit?: string;
  onChange: (value: number) => void;
}

const KNOB_MIN_ANGLE = -135;
const KNOB_MAX_ANGLE = 135;

export default function Knob({ label, value, min, max, step = 0.01, decimals = 2, unit = '', onChange }: KnobProps) {
  const dragStart = useRef<{ y: number; value: number } | null>(null);

  const normalized = (value - min) / (max - min);
  const angle = KNOB_MIN_ANGLE + normalized * (KNOB_MAX_ANGLE - KNOB_MIN_ANGLE);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStart.current = { y: e.clientY, value };

    const handleMove = (ev: MouseEvent) => {
      if (!dragStart.current) return;
      const delta = dragStart.current.y - ev.clientY;
      const range = max - min;
      const sensitivity = ev.shiftKey ? 0.001 : 0.005;
      const newVal = Math.min(max, Math.max(min, dragStart.current.value + delta * range * sensitivity));
      const snapped = step ? Math.round(newVal / step) * step : newVal;
      onChange(parseFloat(snapped.toFixed(decimals)));
    };

    const handleUp = () => {
      dragStart.current = null;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, [value, min, max, step, decimals, onChange]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const range = max - min;
    const direction = e.deltaY < 0 ? 1 : -1;
    const sensitivity = e.shiftKey ? 0.001 : 0.005;
    const newVal = Math.min(max, Math.max(min, value + direction * range * sensitivity));
    const snapped = step ? Math.round(newVal / step) * step : newVal;
    onChange(parseFloat(snapped.toFixed(decimals)));
  }, [value, min, max, step, decimals, onChange]);

  const displayValue = typeof decimals === 'number' ? value.toFixed(decimals) : value;

  return (
    <div className="knob-wrap">
      <div
        className="knob"
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
        title={`${label}: ${displayValue}${unit}`}
      >
        <div className="knob-body">
          <div
            className="knob-pointer"
            style={{ transform: `rotate(${angle}deg)` }}
          />
        </div>
      </div>
      <div className="knob-value">{displayValue}{unit}</div>
      <div className="knob-label">{label}</div>
    </div>
  );
}
