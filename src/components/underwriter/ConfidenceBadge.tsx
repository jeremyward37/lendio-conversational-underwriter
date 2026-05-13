import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Ear, XOctagon } from "lucide-react";
import type { ConfidenceState } from "../../state/types";

export function ConfidenceBadge({
  confidence,
  rationale,
}: {
  confidence: ConfidenceState;
  rationale: string;
}) {
  const cfg = configFor(confidence);

  return (
    <motion.div
      key={confidence}
      initial={{ scale: 0.95, opacity: 0.7 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`rounded-lg p-4 ${cfg.bg} ${cfg.text}`}
    >
      <div className="flex items-center gap-3">
        <cfg.Icon size={28} className={cfg.iconClass} />
        <div>
          <div className="text-xs uppercase tracking-widest opacity-80">{cfg.label}</div>
          <div className="font-serif text-xl font-light leading-tight">{cfg.title}</div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed opacity-90">{rationale}</p>
    </motion.div>
  );
}

function configFor(c: ConfidenceState) {
  switch (c) {
    case "high":
      return {
        bg: "bg-status-green",
        text: "text-white",
        Icon: CheckCircle2,
        iconClass: "text-white",
        label: "High confidence",
        title: "Looks like an offer",
      };
    case "mixed":
      return {
        bg: "bg-status-yellow",
        text: "text-lendio-dark",
        Icon: AlertTriangle,
        iconClass: "text-lendio-dark",
        label: "Mixed signals",
        title: "Needs clarification",
      };
    case "decline":
      return {
        bg: "bg-status-red",
        text: "text-white",
        Icon: XOctagon,
        iconClass: "text-white",
        label: "Structural decline",
        title: "Doesn't pencil",
      };
    case "listening":
    default:
      return {
        bg: "bg-lendio-subtleGray/40",
        text: "text-lendio-cream",
        Icon: Ear,
        iconClass: "text-lendio-cream animate-pulse",
        label: "Insufficient data",
        title: "Listening…",
      };
  }
}
