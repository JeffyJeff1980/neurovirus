interface ToggleButtonProps {
  label: string;
  active: boolean;
  onToggle: () => void;
}

export default function ToggleButton({ label, active, onToggle }: ToggleButtonProps) {
  return (
    <button
      className={`toggle-btn${active ? ' toggle-btn--active' : ''}`}
      onClick={onToggle}
      type="button"
    >
      {label}
    </button>
  );
}
