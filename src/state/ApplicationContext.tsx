import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  ReactNode,
  useCallback,
} from "react";
import type {
  Answer,
  ApplicationState,
  BehaviorState,
  DerivedState,
  QuestionId,
} from "./types";
import { classifyIndustry, looksCommercial } from "../lib/industryClassifier";

const initialBehavior: BehaviorState = {
  timePerQuestion: {},
  revisionsCount: 0,
  hadToCheckCount: 0,
  hadToCheckOnBasics: 0,
  hesitationFlags: 0,
};

const initialDerived: DerivedState = {
  industry: "other",
  seemsCommercialAddress: false,
};

const initialState: ApplicationState = {
  step: "welcome",
  currentQuestionId: null,
  visitedQuestions: [],
  answers: {},
  behavior: { ...initialBehavior },
  derived: { ...initialDerived },
};

type Action =
  | { type: "RESET" }
  | { type: "START" }
  | {
      type: "ANSWER";
      questionId: QuestionId;
      answer: Answer;
      durationMs: number;
      hadToCheck?: boolean;
    }
  | { type: "GO_BACK" }
  | { type: "GO_TO_QUESTION"; questionId: QuestionId }
  | { type: "GO_TO_SUMMARY" }
  | { type: "LOAD_PERSONA"; answers: Partial<Record<QuestionId, Answer>> };

const BASIC_FINANCIAL_IDS: QuestionId[] = ["A5c", "B1", "C1"];

function reducer(state: ApplicationState, action: Action): ApplicationState {
  switch (action.type) {
    case "RESET":
      return { ...initialState, behavior: { ...initialBehavior }, derived: { ...initialDerived } };

    case "START":
      return { ...state, step: "question" };

    case "ANSWER": {
      const wasAnswered = !!state.answers[action.questionId];
      const isSkip = action.answer.kind === "skipped" || !!action.hadToCheck;
      const newAnswers = { ...state.answers, [action.questionId]: action.answer };

      // Update derived state on the relevant answers
      let derived = state.derived;
      if (action.questionId === "A4" && action.answer.kind === "text") {
        derived = { ...derived, industry: classifyIndustry(action.answer.value) };
      }
      if (action.questionId === "A1" && action.answer.kind === "text") {
        derived = { ...derived, seemsCommercialAddress: looksCommercial(action.answer.value) };
      }

      // Behavior bookkeeping
      const newBehavior: BehaviorState = {
        ...state.behavior,
        timePerQuestion: {
          ...state.behavior.timePerQuestion,
          [action.questionId]: action.durationMs,
        },
        revisionsCount:
          wasAnswered && !isSkip ? state.behavior.revisionsCount + 1 : state.behavior.revisionsCount,
        hadToCheckCount: isSkip ? state.behavior.hadToCheckCount + 1 : state.behavior.hadToCheckCount,
        hadToCheckOnBasics:
          isSkip && BASIC_FINANCIAL_IDS.includes(action.questionId)
            ? state.behavior.hadToCheckOnBasics + 1
            : state.behavior.hadToCheckOnBasics,
        hesitationFlags:
          action.durationMs > 60_000 &&
          (action.answer.kind === "currency" || action.answer.kind === "number") &&
          !wasAnswered
            ? state.behavior.hesitationFlags + 1
            : state.behavior.hesitationFlags,
      };

      const newVisited = state.visitedQuestions.includes(action.questionId)
        ? state.visitedQuestions
        : [...state.visitedQuestions, action.questionId];

      return {
        ...state,
        answers: newAnswers,
        behavior: newBehavior,
        derived,
        visitedQuestions: newVisited,
      };
    }

    case "GO_BACK": {
      const v = state.visitedQuestions;
      if (v.length <= 1) {
        return { ...state, step: "welcome", currentQuestionId: null };
      }
      const nextVisited = v.slice(0, -1);
      const prev = nextVisited[nextVisited.length - 1];
      return { ...state, currentQuestionId: prev, visitedQuestions: nextVisited, step: "question" };
    }

    case "GO_TO_QUESTION":
      return {
        ...state,
        step: "question",
        currentQuestionId: action.questionId,
        visitedQuestions: state.visitedQuestions.includes(action.questionId)
          ? state.visitedQuestions
          : [...state.visitedQuestions, action.questionId],
      };

    case "GO_TO_SUMMARY":
      return { ...state, step: "summary" };

    case "LOAD_PERSONA": {
      // Recompute derived from the persona's A1/A4 answers
      let industry: DerivedState["industry"] = "other";
      let commercial = false;
      const a4 = action.answers["A4"];
      if (a4 && a4.kind === "text") industry = classifyIndustry(a4.value);
      const a1 = action.answers["A1"];
      if (a1 && a1.kind === "text") commercial = looksCommercial(a1.value);
      return {
        ...state,
        answers: { ...action.answers },
        derived: { industry, seemsCommercialAddress: commercial },
        // Reset behavior so the demo persona doesn't carry stale signals
        behavior: { ...initialBehavior },
      };
    }

    default:
      return state;
  }
}

interface ApplicationCtx {
  state: ApplicationState;
  reset(): void;
  start(): void;
  answer(
    questionId: QuestionId,
    answer: Answer,
    durationMs: number,
    options?: { hadToCheck?: boolean }
  ): void;
  goBack(): void;
  goToQuestion(questionId: QuestionId): void;
  goToSummary(): void;
  loadPersona(answers: Partial<Record<QuestionId, Answer>>): void;
}

const Ctx = createContext<ApplicationCtx | null>(null);

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const reset = useCallback(() => dispatch({ type: "RESET" }), []);
  const start = useCallback(() => dispatch({ type: "START" }), []);
  const answer = useCallback(
    (
      questionId: QuestionId,
      answer: Answer,
      durationMs: number,
      options?: { hadToCheck?: boolean }
    ) =>
      dispatch({
        type: "ANSWER",
        questionId,
        answer,
        durationMs,
        hadToCheck: options?.hadToCheck,
      }),
    []
  );
  const goBack = useCallback(() => dispatch({ type: "GO_BACK" }), []);
  const goToQuestion = useCallback(
    (questionId: QuestionId) => dispatch({ type: "GO_TO_QUESTION", questionId }),
    []
  );
  const goToSummary = useCallback(() => dispatch({ type: "GO_TO_SUMMARY" }), []);
  const loadPersona = useCallback(
    (answers: Partial<Record<QuestionId, Answer>>) =>
      dispatch({ type: "LOAD_PERSONA", answers }),
    []
  );

  const value = useMemo(
    () => ({
      state,
      reset,
      start,
      answer,
      goBack,
      goToQuestion,
      goToSummary,
      loadPersona,
    }),
    [state, reset, start, answer, goBack, goToQuestion, goToSummary, loadPersona]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApplication(): ApplicationCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApplication must be used inside ApplicationProvider");
  return ctx;
}
