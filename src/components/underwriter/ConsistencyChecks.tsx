import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { CheckResult, UnderwriterState } from "../../state/types";

const CHECK_ORDER: { id: keyof UnderwriterState["checks"]; label: string }[] = [
  { id: "revenueTriangulation", label: "Revenue triangulation" },
  { id: "trajectoryCoherence", label: "Trajectory coherence" },
  { id: "debtBurden", label: "Debt burden reality check" },
  { id: "employeeRevenue", label: "Employee-to-revenue sanity" },
  { id: "rentRevenue", label: "Rent-to-revenue ratio" },
];

export function ConsistencyChecks({ uw }: { uw: UnderwriterState }) {
  return (
    <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
      <div className="text-xs uppercase tracking-widest opacity-70">Consistency checks</div>
      <div className="mt-3 space-y-2">
        {CHECK_ORDER.map(({ id, label }) => (
          <CheckRow key={id} label={label} result={uw.checks[id]} />
        ))}
      </div>
    </div>
  );
}

function CheckRow({ label, result }: { label: string; result: CheckResult }) {
  const [open, setOpen] = useState(false);
  const dot = dotClassFor(result.status);

  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      className="w-full rounded border border-transparent px-2 py-1.5 text-left text-[12px] hover:border-lendio-darkAlt"
    >
      <div className="flex items-center gap-2">
        <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />
        <span className="font-medium">{label}</span>
        <span className="ml-auto text-[10px] uppercase opacity-60">{result.status}</span>
      </div>
      <div className="mt-1 text-[11px] opacity-80">{result.headline}</div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded bg-lendio-dark/40 p-2 text-[11px] leading-snug opacity-90">
              {result.detail}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

function dotClassFor(status: CheckResult["status"]) {
  switch (status) {
    case "green":
      return "bg-status-green";
    case "yellow":
      return "bg-status-yellow";
    case "red":
      return "bg-status-red";
    case "pending":
    default:
      return "bg-lendio-subtleGray/60";
  }
}
