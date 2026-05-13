import type { UnderwriterState } from "../../state/types";

export function BehavioralSignals({ uw }: { uw: UnderwriterState }) {
  return (
    <div className="rounded-lg border border-lendio-darkAlt bg-lendio-darkAlt/40 p-4">
      <div className="text-xs uppercase tracking-widest opacity-70">Behavioral signals</div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {uw.behavioralReadout.map((b) => (
          <div key={b.label} className="rounded bg-lendio-dark/40 p-2">
            <div className="text-[10px] uppercase opacity-60">{b.label}</div>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`font-mono text-lg ${
                  b.status === "warn" ? "text-status-yellow" : "text-lendio-cream"
                }`}
              >
                {b.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
