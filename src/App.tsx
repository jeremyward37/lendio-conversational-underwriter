import { useEffect, useMemo, useState } from "react";
import { Header } from "./components/Header";
import { BorrowerPane } from "./components/borrower/BorrowerPane";
import { UnderwriterPane } from "./components/underwriter/UnderwriterPane";
import { useApplication } from "./state/ApplicationContext";
import { score } from "./lib/scoring";

export function App() {
  const { state } = useApplication();
  const [shimmerKey, setShimmerKey] = useState(0);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1440
  );

  useEffect(() => {
    function onResize() {
      setWindowWidth(window.innerWidth);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Whenever the answer-count changes, trigger a shimmer cue on the underwriter pane.
  const answerCount = Object.keys(state.answers).length;
  useEffect(() => {
    setShimmerKey((k) => k + 1);
  }, [answerCount]);

  const underwriter = useMemo(() => score(state), [state]);

  if (windowWidth < 1280) {
    return (
      <div className="flex h-screen items-center justify-center bg-lendio-cream p-12 text-center">
        <div>
          <h1 className="font-serif text-3xl text-lendio-dark">Best viewed on a wider display.</h1>
          <p className="mt-3 text-lendio-subtleGray">
            This is a demo tool — please open it on a desktop browser at 1280px or wider.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-lendio-cream">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <div className="w-2/3 overflow-y-auto bg-lendio-cream">
          <BorrowerPane underwriter={underwriter} />
        </div>
        <div className="uw-scroll w-1/3 overflow-y-auto border-l border-lendio-darkAlt bg-lendio-dark text-lendio-cream">
          <UnderwriterPane underwriter={underwriter} shimmerKey={shimmerKey} />
        </div>
      </div>
    </div>
  );
}
