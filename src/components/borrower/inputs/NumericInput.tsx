import { useEffect, useRef } from "react";

export function NumericInput({
  value,
  onChange,
  onSubmit,
  allowDecimal,
  placeholder,
}: {
  value: number | null;
  onChange: (n: number | null) => void;
  onSubmit?: () => void;
  allowDecimal?: boolean;
  placeholder?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <input
      ref={ref}
      inputMode={allowDecimal ? "decimal" : "numeric"}
      type="text"
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => {
        const raw = e.target.value;
        if (raw === "") return onChange(null);
        const cleaned = allowDecimal
          ? raw.replace(/[^0-9.]/g, "")
          : raw.replace(/[^0-9]/g, "");
        const n = Number(cleaned);
        if (!isNaN(n)) onChange(n);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && onSubmit) onSubmit();
      }}
      className="w-full rounded-lg border border-lendio-borderGray bg-lendio-white px-4 py-4 text-2xl text-lendio-dark outline-none focus:border-lendio-blue"
    />
  );
}
