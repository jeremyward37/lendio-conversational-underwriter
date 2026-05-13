import { useApplication } from "../../state/ApplicationContext";
import { Welcome } from "./Welcome";
import { Question } from "./Question";
import { SummaryScreen } from "./SummaryScreen";
import type { UnderwriterState } from "../../state/types";

export function BorrowerPane({ underwriter }: { underwriter: UnderwriterState }) {
  const { state } = useApplication();

  return (
    <div className="mx-auto flex h-full w-full max-w-[560px] flex-col px-8">
      {state.step === "welcome" && <Welcome />}
      {state.step === "question" && state.currentQuestionId && (
        <Question id={state.currentQuestionId} />
      )}
      {state.step === "summary" && <SummaryScreen underwriter={underwriter} />}
    </div>
  );
}
