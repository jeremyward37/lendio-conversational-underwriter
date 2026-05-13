import { useEffect, useRef } from "react";

export function FreeText({
  value,
  onChange,
  multiline,
  placeholder,
  minChars,
}: {
  value: string;
  onChange: (s: string) => void;
  multiline?: boolean;
  placeholder?: string;
  minChars?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    (multiline ? taRef.current : inputRef.current)?.focus();
  }, [multiline]);

  const helper =
    minChars && value.length < minChars ? `${value.length}/${minChars} characters` : null;

  return (
    <div>
      {multiline ? (
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={4}
          className="w-full rounded-lg border border-lendio-borderGray bg-lendio-white p-4 text-base text-lendio-dark outline-none focus:border-lendio-blue"
        />
      ) : (
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-lendio-borderGray bg-lendio-white p-4 text-base text-lendio-dark outline-none focus:border-lendio-blue"
        />
      )}
      {helper && <div className="mt-2 text-xs text-lendio-subtleGray">{helper}</div>}
    </div>
  );
}
