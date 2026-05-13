import { useApplication } from "../../state/ApplicationContext";
import { nextQuestion } from "../../data/questions";

export function Welcome() {
  const { state, start, goToQuestion } = useApplication();

  function handleStart() {
    start();
    const first = nextQuestion(state, null);
    if (first) goToQuestion(first);
  }

  return (
    <div className="flex flex-col items-start py-16">
      <div className="font-serif text-3xl font-light lowercase tracking-tight text-lendio-dark">
        lendio
      </div>
      <h1 className="mt-10 font-serif text-5xl font-light leading-tight text-lendio-dark">
        Let's get to know your business.
      </h1>
      <p className="mt-6 text-lg text-lendio-midGray">
        About 22 quick questions. No documents. Most owners finish in under 10 minutes.
      </p>
      <button
        onClick={handleStart}
        className="mt-12 rounded-full bg-lendio-blue px-10 py-4 text-base font-medium text-white shadow-sm transition-colors hover:bg-lendio-blueDark"
      >
        Start
      </button>
      <p className="mt-6 text-sm text-lendio-subtleGray">
        Your answers stay on this device — this is a prototype.
      </p>
    </div>
  );
}
