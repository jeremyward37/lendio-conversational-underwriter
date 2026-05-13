const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function SeasonalityInput({
  affected,
  months,
  onChange,
}: {
  affected: boolean;
  months: string[];
  onChange: (affected: boolean, months: string[]) => void;
}) {
  function toggleMonth(m: string) {
    if (months.includes(m)) onChange(affected, months.filter((x) => x !== m));
    else onChange(affected, [...months, m]);
  }

  return (
    <div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onChange(true, months)}
          className={`flex-1 rounded-full border px-6 py-3 text-base transition-colors ${
            affected
              ? "border-lendio-blue bg-lendio-blue text-white"
              : "border-lendio-borderGray bg-lendio-white text-lendio-dark"
          }`}
        >
          Yes, it's seasonal
        </button>
        <button
          type="button"
          onClick={() => onChange(false, [])}
          className={`flex-1 rounded-full border px-6 py-3 text-base transition-colors ${
            !affected
              ? "border-lendio-blue bg-lendio-blue text-white"
              : "border-lendio-borderGray bg-lendio-white text-lendio-dark"
          }`}
        >
          No, pretty steady
        </button>
      </div>
      {affected && (
        <div className="mt-5">
          <p className="mb-2 text-sm text-lendio-subtleGray">
            Tap the months that are noticeably slow:
          </p>
          <div className="flex flex-wrap gap-2">
            {MONTHS.map((m) => {
              const selected = months.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMonth(m)}
                  className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                    selected
                      ? "border-lendio-blue bg-lendio-blue text-white"
                      : "border-lendio-borderGray bg-lendio-white text-lendio-dark"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
