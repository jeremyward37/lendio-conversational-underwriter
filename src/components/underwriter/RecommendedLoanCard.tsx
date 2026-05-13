import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import type { UnderwriterState } from "../../state/types";

export function RecommendedLoanCard({ uw }: { uw: UnderwriterState }) {
  if (uw.confidence === "decline") {
    return (
      <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
        <div className="text-xs uppercase tracking-widest opacity-70">Recommended loan</div>
        <div className="mt-1 font-serif text-4xl font-light text-status-red">—</div>
        <div className="mt-2 text-xs opacity-70">No offer — see rationale above.</div>
      </div>
    );
  }
  if (uw.confidence === "listening" || uw.recommendedLoan == null || uw.loanFormula == null) {
    return (
      <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
        <div className="text-xs uppercase tracking-widest opacity-70">Recommended loan</div>
        <div className="mt-2 h-8 w-2/3 animate-pulse rounded bg-lendio-subtleGray/30" />
        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-lendio-subtleGray/20" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
      <div className="text-xs uppercase tracking-widest opacity-70">Recommended max loan</div>
      <AnimatedDollar value={uw.recommendedLoan} />
      <div className="mt-2 text-[11px] font-mono leading-relaxed opacity-70">
        ${uw.loanFormula.revenue.toLocaleString()} × {uw.loanFormula.tibMult} ×{" "}
        {uw.loanFormula.healthFactor} = $
        {uw.recommendedLoan.toLocaleString()}
      </div>
    </div>
  );
}

function AnimatedDollar({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (n) => `$${Math.round(n).toLocaleString("en-US")}`);
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.5, ease: "easeOut" });
    return controls.stop;
  }, [value, mv]);
  return (
    <motion.div className="mt-1 font-serif text-4xl font-light text-lendio-lime">
      {rounded}
    </motion.div>
  );
}
