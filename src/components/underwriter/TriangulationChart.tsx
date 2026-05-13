import { motion } from "framer-motion";
import type { UnderwriterState } from "../../state/types";

interface Row {
  label: string;
  value: number | null;
  hint: string;
}

export function TriangulationChart({ uw }: { uw: UnderwriterState }) {
  const t = uw.triangulation;
  const rows: Row[] = [
    { label: "R1 · Self-report", value: t.r1, hint: "C1" },
    { label: "R2 · Unit econ", value: t.r2, hint: "C2 × C3" },
    { label: "R3 · Expense floor", value: t.r3, hint: "C4–C5 ÷ margin" },
  ];

  const max = Math.max(
    t.estimate ?? 0,
    ...rows.map((r) => r.value ?? 0),
    1
  );

  return (
    <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-widest opacity-70">Revenue triangulation</div>
        <div className="text-[10px] uppercase opacity-50">
          {t.convergence === "pending"
            ? "pending"
            : t.convergence === "tight"
            ? "converged"
            : t.convergence === "loose"
            ? "loose"
            : "diverged"}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((r) => (
          <BarRow
            key={r.label}
            label={r.label}
            hint={r.hint}
            value={r.value}
            max={max}
            estimate={t.estimate}
            convergence={t.convergence}
          />
        ))}
        <div className="mt-2 border-t border-lendio-darkAlt pt-3">
          <BarRow
            label="Triangulated estimate"
            hint="weighted toward low when diverged"
            value={t.estimate}
            max={max}
            estimate={t.estimate}
            convergence={t.convergence}
            isEstimate
          />
        </div>
      </div>
    </div>
  );
}

function BarRow({
  label,
  hint,
  value,
  max,
  estimate,
  convergence,
  isEstimate,
}: {
  label: string;
  hint: string;
  value: number | null;
  max: number;
  estimate: number | null;
  convergence: UnderwriterState["triangulation"]["convergence"];
  isEstimate?: boolean;
}) {
  const pct = value != null && max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const delta =
    value != null && estimate != null && estimate > 0
      ? Math.round(((value - estimate) / estimate) * 100)
      : null;

  let barColor = "bg-lendio-blue";
  if (!isEstimate && value != null && estimate != null) {
    const div = Math.abs(value - estimate) / estimate;
    if (convergence === "tight") barColor = "bg-status-green";
    else if (div > 0.5) barColor = "bg-status-red";
    else if (div > 0.3) barColor = "bg-status-yellow";
    else barColor = "bg-status-green";
  }
  if (isEstimate) barColor = "bg-lendio-blue";

  return (
    <div>
      <div className="flex items-baseline justify-between text-[11px]">
        <span className={isEstimate ? "font-semibold opacity-100" : "opacity-80"}>{label}</span>
        <span className="opacity-50">{hint}</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="relative h-3 flex-1 overflow-hidden rounded bg-lendio-darkAlt/60">
          {value != null ? (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`absolute inset-y-0 left-0 ${barColor}`}
            />
          ) : (
            <div className="absolute inset-y-0 left-0 w-1/3 animate-pulse bg-lendio-subtleGray/20" />
          )}
        </div>
        <span className="w-20 shrink-0 text-right text-[11px] font-mono">
          {value != null ? `$${Math.round(value).toLocaleString()}` : "awaiting…"}
        </span>
      </div>
      {delta != null && !isEstimate && (
        <div className="mt-1 text-right text-[10px] opacity-60">
          {delta > 0 ? "+" : ""}
          {delta}% vs estimate
        </div>
      )}
    </div>
  );
}
