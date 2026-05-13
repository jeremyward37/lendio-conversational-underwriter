import { useState } from "react";

export function TagChips({
  value,
  onChange,
  options,
  allowOther,
}: {
  value: string[];
  onChange: (vs: string[]) => void;
  options: { value: string; label: string }[];
  allowOther?: boolean;
}) {
  const [other, setOther] = useState("");

  function toggle(v: string) {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else onChange([...value, v]);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const selected = value.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => toggle(o.value)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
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
      {allowOther && (
        <div className="mt-4">
          <input
            type="text"
            placeholder="Other (optional)"
            value={other}
            onChange={(e) => setOther(e.target.value)}
            className="w-full rounded-lg border border-lendio-borderGray bg-lendio-white p-3 text-sm text-lendio-dark outline-none focus:border-lendio-blue"
          />
        </div>
      )}
    </div>
  );
}
