import { useEffect, useState } from "react";
import type { UnderwriterState } from "../../state/types";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { RecommendedLoanCard } from "./RecommendedLoanCard";
import { TriangulationChart } from "./TriangulationChart";
import { ConsistencyChecks } from "./ConsistencyChecks";
import { BehavioralSignals } from "./BehavioralSignals";
import { FlagStack } from "./FlagStack";

export function UnderwriterPane({
  underwriter,
  shimmerKey,
}: {
  underwriter: UnderwriterState;
  shimmerKey: number;
}) {
  const [shimmer, setShimmer] = useState(false);
  useEffect(() => {
    if (shimmerKey === 0) return;
    setShimmer(true);
    const t = setTimeout(() => setShimmer(false), 250);
    return () => clearTimeout(t);
  }, [shimmerKey]);

  return (
    <div
      className={`flex h-full flex-col gap-4 p-5 ${shimmer ? "shimmer-left" : ""}`}
      aria-live="polite"
    >
      <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-lendio-lime">
        Underwriter · live view
      </div>

      <ConfidenceBadge confidence={underwriter.confidence} rationale={underwriter.rationale} />
      <RecommendedLoanCard uw={underwriter} />
      <TriangulationChart uw={underwriter} />
      <ConsistencyChecks uw={underwriter} />
      <BehavioralSignals uw={underwriter} />
      <FlagStack flags={underwriter.flags} />

      <div className="mt-auto pt-4 text-[10px] opacity-40">
        Industry: {underwriter.derived.industry}
        {underwriter.derived.seemsCommercialAddress && " · commercial address pattern"}
      </div>
    </div>
  );
}
