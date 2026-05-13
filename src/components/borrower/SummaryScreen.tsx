import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { UnderwriterState } from "../../state/types";
import { useApplication } from "../../state/ApplicationContext";

export function SummaryScreen({ underwriter }: { underwriter: UnderwriterState }) {
  const { state } = useApplication();
  const [showMath, setShowMath] = useState(false);

  const headline = headlineFor(underwriter.confidence);

  return (
    <div className="py-12">
      <div className="text-xs font-medium uppercase tracking-widest text-lendio-subtleGray">
        Your application
      </div>
      <h1 className="mt-3 font-serif text-3xl font-light leading-tight text-lendio-dark sm:text-4xl">
        {headline}
      </h1>

      {underwriter.confidence === "high" && underwriter.recommendedLoan && (
        <div className="mt-8 rounded-xl border border-lendio-borderGray bg-lendio-white p-6">
          <div className="text-xs uppercase tracking-widest text-lendio-subtleGray">
            Recommended amount
          </div>
          <div className="mt-2 font-serif text-4xl font-light text-lendio-dark">
            ${underwriter.recommendedLoan.toLocaleString("en-US")}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-lendio-midGray">
            <div>
              <div className="text-xs text-lendio-subtleGray">Indicative APR</div>
              <div className="mt-1">15 – 22%</div>
            </div>
            <div>
              <div className="text-xs text-lendio-subtleGray">Indicative term</div>
              <div className="mt-1">12 – 24 months</div>
            </div>
          </div>
          <p className="mt-6 text-sm text-lendio-midGray">
            What's next: a Lendio funding specialist will reach out within one business day to
            confirm a few details and finalize your offer.
          </p>
        </div>
      )}

      {underwriter.confidence === "mixed" && (
        <div className="mt-8 rounded-xl border border-lendio-borderGray bg-lendio-white p-6">
          <p className="text-base text-lendio-midGray">
            We have a few more things we'd like to understand before we can finalize an offer.
          </p>
          <ul className="mt-5 space-y-4">
            {underwriter.flags
              .filter((f) => f.severity === "yellow")
              .slice(0, 3)
              .map((f) => (
                <li key={f.id} className="border-l-2 border-status-yellow pl-4">
                  <div className="font-serif text-lg text-lendio-dark">{f.followUp}</div>
                </li>
              ))}
          </ul>
        </div>
      )}

      {underwriter.confidence === "decline" && (
        <div className="mt-8 rounded-xl border border-lendio-borderGray bg-lendio-white p-6">
          <p className="text-base text-lendio-midGray">
            Based on the information you've shared, we aren't able to extend an offer at this
            time. This is rarely the end of the road — many businesses become a strong fit after
            a few months of additional history or a small shift in their financial picture.
          </p>
          <p className="mt-4 text-sm text-lendio-subtleGray">
            You're welcome to revisit when you'd like, or explore alternative options that may
            be a better fit today.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowMath((v) => !v)}
        className="mt-8 flex items-center gap-2 text-sm font-medium text-lendio-blue"
      >
        {showMath ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        Show me the math
      </button>

      {showMath && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 overflow-hidden rounded-xl border border-lendio-borderGray bg-lendio-white p-6 text-sm text-lendio-dark"
        >
          <h3 className="font-serif text-lg">Triangulated revenue</h3>
          <p className="mt-2 text-lendio-midGray">
            R1 self-reported:{" "}
            <strong>{fmtCur(underwriter.triangulation.r1)}</strong> / mo · R2 unit-economics:{" "}
            <strong>{fmtCur(underwriter.triangulation.r2)}</strong> / mo · R3 expense-floor:{" "}
            <strong>{fmtCur(underwriter.triangulation.r3)}</strong> / mo. Estimate:{" "}
            <strong>{fmtCur(underwriter.triangulation.estimate)}</strong> / mo (
            {underwriter.triangulation.convergence}).
          </p>

          <h3 className="mt-6 font-serif text-lg">Consistency checks</h3>
          <ul className="mt-2 space-y-2">
            {Object.entries(underwriter.checks).map(([k, c]) => (
              <li key={k}>
                <strong className="capitalize">{prettyCheckName(k)}</strong> — {c.status}: {c.headline}
              </li>
            ))}
          </ul>

          {underwriter.loanFormula && (
            <>
              <h3 className="mt-6 font-serif text-lg">Loan sizing</h3>
              <p className="mt-2 text-lendio-midGray">
                ${underwriter.loanFormula.revenue.toLocaleString()} × time mult{" "}
                {underwriter.loanFormula.tibMult} × health factor{" "}
                {underwriter.loanFormula.healthFactor} ={" "}
                <strong>
                  ${(underwriter.recommendedLoan ?? 0).toLocaleString()}
                </strong>
              </p>
            </>
          )}

          <h3 className="mt-6 font-serif text-lg">Industry</h3>
          <p className="mt-2 text-lendio-midGray">
            Classified as <strong>{state.derived.industry}</strong>
            {state.derived.seemsCommercialAddress
              ? " · address pattern reads as commercial"
              : ""}
            .
          </p>
        </motion.div>
      )}
    </div>
  );
}

function headlineFor(c: UnderwriterState["confidence"]): string {
  switch (c) {
    case "high":
      return "Looks good — here's your offer.";
    case "mixed":
      return "We need to ask you a couple more things.";
    case "decline":
      return "We aren't able to extend an offer right now.";
    default:
      return "Reviewing your answers…";
  }
}

function fmtCur(n: number | null): string {
  if (n == null) return "—";
  return "$" + Math.round(n).toLocaleString("en-US");
}

function prettyCheckName(k: string): string {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, (m) => m.toUpperCase());
}
