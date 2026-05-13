export function RadioGroup({
  value,
  onChange,
  options,
}: {
  value: string | null;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((o) => {
        const selected = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`w-full rounded-full border px-6 py-4 text-left text-base transition-colors ${
              selected
                ? "border-lendio-blue bg-lendio-blue text-white"
                : "border-lendio-borderGray bg-lendio-white text-lendio-dark hover:border-lendio-blue/50"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
