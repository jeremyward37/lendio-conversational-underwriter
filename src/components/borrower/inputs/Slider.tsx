export function Slider({
  value,
  onChange,
  min,
  max,
  step,
  unit,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline gap-2">
        <span className="font-serif text-5xl font-light text-lendio-dark">{value}</span>
        <span className="text-2xl text-lendio-midGray">{unit}</span>
      </div>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-lendio-blue"
      />
    </div>
  );
}
