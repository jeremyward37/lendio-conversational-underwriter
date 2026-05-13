import { useApplication } from "../state/ApplicationContext";
import { nextQuestion, topicNumberFor, totalTopics } from "../data/questions";
import { personas } from "../lib/demoPersonas";
import { useEffect, useState } from "react";

function useDemoMode(): boolean {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setDemo(params.has("demo"));
  }, []);
  return demo;
}

export function Header() {
  const { state, reset, loadPersona, goToQuestion } = useApplication();
  const demoMode = useDemoMode();

  const currentTopic = state.currentQuestionId ? topicNumberFor(state.currentQuestionId) : 0;
  const total = totalTopics();
  const progressPct = Math.min(100, Math.max(0, ((currentTopic - 1) / total) * 100));

  function handlePersonaSelect(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value;
    if (!id) return;
    const p = personas.find((p) => p.id === id);
    if (!p) return;
    loadPersona(p.answers);
    const first = nextQuestion({ ...state, answers: p.answers }, null);
    if (first) goToQuestion(first);
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-lendio-borderGray bg-lendio-white px-6">
      <div className="font-serif text-2xl font-light lowercase tracking-tight text-lendio-dark">
        lendio
      </div>
      <div className="flex flex-col items-center">
        <div className="text-xs uppercase tracking-widest text-lendio-subtleGray">
          Prototype · Self-Attestation Interview
        </div>
        {state.step === "question" && (
          <div className="mt-1 flex items-center gap-3">
            <span className="text-xs text-lendio-midGray">
              Question {currentTopic} of {total}
            </span>
            <div className="h-1 w-48 overflow-hidden rounded-full bg-lendio-borderGray">
              <div
                className="h-full bg-lendio-blue transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-3">
        {demoMode && (
          <select
            className="rounded-md border border-lendio-borderGray bg-lendio-white px-2 py-1 text-xs text-lendio-dark"
            defaultValue=""
            onChange={handlePersonaSelect}
          >
            <option value="">Load persona…</option>
            {personas.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={reset}
          className="rounded-md border border-lendio-blue px-3 py-1 text-sm text-lendio-dark transition-colors hover:bg-lendio-blue hover:text-lendio-white"
        >
          Reset demo
        </button>
      </div>
    </header>
  );
}
