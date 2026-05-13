export function ExpenseInput({
  category,
  amount,
  onCategory,
  onAmount,
}: {
  category: string;
  amount: number | null;
  onCategory: (s: string) => void;
  onAmount: (n: number | null) => void;
}) {
  return (
    <div className="flex gap-3">
      <input
        type="text"
        value={category}
        onChange={(e) => onCategory(e.target.value)}
        placeholder="Category (e.g., Payroll)"
        className="flex-1 rounded-lg border border-lendio-borderGray bg-lendio-white px-3 py-3 text-base text-lendio-dark outline-none focus:border-lendio-blue"
      />
      <div className="flex w-44 items-center rounded-lg border border-lendio-borderGray bg-lendio-white px-3 focus-within:border-lendio-blue">
        <span className="mr-1 text-lg text-lendio-midGray">$</span>
        <input
          inputMode="numeric"
          value={amount != null ? amount.toLocaleString("en-US") : ""}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9]/g, "");
            onAmount(raw === "" ? null : Number(raw));
          }}
          placeholder="0"
          className="w-full bg-transparent py-3 text-right text-base outline-none"
        />
      </div>
    </div>
  );
}
