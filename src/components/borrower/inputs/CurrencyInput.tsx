import { useEffect, useRef, useState } from "react";

export function CurrencyInput({
  value,
  onChange,
  onSubmit,
  placeholder,
}: {
  value: number | null;
  onChange: (n: number | null) => void;
  onSubmit?: () => void;
  placeholder?: string;
}) {
  const [text, setText] = useState(value != null ? formatNumber(value) : "");
  const [giveOrTake, setGiveOrTake] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(value != null ? formatNumber(value) : "");
  }, [value]);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    if (raw === "") {
      setText("");
      onChange(null);
      return;
    }
    const n = Number(raw);
    if (!isNaN(n)) {
      setText(formatNumber(n));
      onChange(n);
    }
  }

  return (
    <div>
      <div className="flex items-center rounded-lg border border-lendio-borderGray bg-lendio-white px-4 focus-within:border-lendio-blue">
        <span className="mr-2 text-2xl text-lendio-midGray">$</span>
        <input
          ref={ref}
          inputMode="numeric"
          value={text}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onSubmit) onSubmit();
          }}
          placeholder={placeholder ?? "0"}
          className="w-full bg-transparent py-4 text-right text-2xl text-lendio-dark outline-none"
        />
      </div>
      <button
        type="button"
        onClick={() => setGiveOrTake((v) => !v)}
        className={`mt-3 rounded-full border px-3 py-1 text-xs transition-colors ${
          giveOrTake
            ? "border-lendio-blue bg-lendio-blue/10 text-lendio-blue"
            : "border-lendio-borderGray text-lendio-subtleGray"
        }`}
      >
        ± give or take
      </button>
    </div>
  );
}

function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}
