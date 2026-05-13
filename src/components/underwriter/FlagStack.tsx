import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Flag } from "../../state/types";

export function FlagStack({ flags }: { flags: Flag[] }) {
  if (flags.length === 0) return null;

  return (
    <div>
      <div className="text-xs uppercase tracking-widest opacity-70">Flags</div>
      <div className="mt-3 space-y-2">
        <AnimatePresence initial={false}>
          {flags.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 40, opacity: 0 }}
              transition={{ delay: i * 0.05, duration: 0.25, ease: "easeOut" }}
            >
              <FlagCard flag={f} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FlagCard({ flag }: { flag: Flag }) {
  const [open, setOpen] = useState(false);
  const borderColor = flag.severity === "red" ? "border-status-red" : "border-status-yellow";
  const labelColor = flag.severity === "red" ? "text-status-red" : "text-status-yellow";

  return (
    <div className={`rounded-lg border ${borderColor} bg-lendio-darkAlt/40 p-3`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 text-left"
      >
        <span className={`text-[10px] font-semibold uppercase tracking-widest ${labelColor}`}>
          {flag.severity}
        </span>
        <span className="text-[12px] font-medium">{flag.label}</span>
        <span className="ml-auto opacity-60">
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 text-[11px] leading-snug opacity-90">{flag.explanation}</div>
            <div className="mt-2 rounded bg-lendio-dark/40 p-2 text-[11px] italic opacity-90">
              Suggested follow-up:&nbsp;{flag.followUp}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
