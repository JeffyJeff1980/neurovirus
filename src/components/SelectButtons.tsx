interface SelectButtonsProps<T extends string> {
  options: T[];
  value: T;
  onChange: (v: T) => void;
}

export default function SelectButtons<T extends string>({ options, value, onChange }: SelectButtonsProps<T>) {
  return (
    <div className="select-btns">
      {options.map((opt) => (
        <button
          key={opt}
          className={`select-btn${value === opt ? ' select-btn--active' : ''}`}
          onClick={() => onChange(opt)}
          type="button"
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
