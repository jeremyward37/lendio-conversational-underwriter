import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApplication } from "../../state/ApplicationContext";
import { nextQuestion, questions, QuestionDef } from "../../data/questions";
import type { Answer, QuestionId } from "../../state/types";
import { CurrencyInput } from "./inputs/CurrencyInput";
import { NumericInput } from "./inputs/NumericInput";
import { RadioGroup } from "./inputs/RadioGroup";
import { FreeText } from "./inputs/FreeText";
import { TagChips } from "./inputs/TagChips";
import { ExpenseInput } from "./inputs/ExpenseInput";
import { Slider } from "./inputs/Slider";
import { SeasonalityInput } from "./inputs/SeasonalityInput";

interface DraftValue {
  text?: string;
  number?: number | null;
  radio?: string;
  expenseCategory?: string;
  expenseAmount?: number | null;
  twoCat1?: string;
  twoAmt1?: number | null;
  twoCat2?: string;
  twoAmt2?: number | null;
  tagValues?: string[];
  slider?: number;
  affected?: boolean;
  months?: string[];
}

function initialDraft(def: QuestionDef, existing: Answer | undefined): DraftValue {
  if (!existing) {
    if (def.input.kind === "slider") return { slider: def.input.min };
    if (def.input.kind === "seasonality") return { affected: false, months: [] };
    if (def.input.kind === "tagChips") return { tagValues: [] };
    if (def.input.kind === "expense") return { expenseCategory: "", expenseAmount: null };
    if (def.input.kind === "twoExpenses")
      return { twoCat1: "", twoAmt1: null, twoCat2: "", twoAmt2: null };
    return {};
  }
  switch (existing.kind) {
    case "text":
      return { text: existing.value };
    case "number":
      return { number: existing.value };
    case "currency":
      return { number: existing.value };
    case "radio":
      return { radio: existing.value };
    case "expense":
      return { expenseCategory: existing.category, expenseAmount: existing.amount };
    case "twoExpenses":
      return {
        twoCat1: existing.first.category,
        twoAmt1: existing.first.amount,
        twoCat2: existing.second.category,
        twoAmt2: existing.second.amount,
      };
    case "tagChips":
      return { tagValues: existing.values };
    case "slider":
      return { slider: existing.value };
    case "seasonality":
      return { affected: existing.affected, months: existing.months };
    default:
      return {};
  }
}

function isComplete(def: QuestionDef, d: DraftValue): boolean {
  switch (def.input.kind) {
    case "text":
      return !!d.text && d.text.length >= (def.input.minChars ?? 1);
    case "longText":
      return !!d.text && d.text.trim().length > 0;
    case "currency":
    case "integer":
    case "decimal":
      return d.number != null && !isNaN(d.number);
    case "radio":
      return !!d.radio;
    case "expense":
      return !!d.expenseCategory && d.expenseAmount != null && d.expenseAmount >= 0;
    case "twoExpenses":
      return (
        !!d.twoCat1 &&
        d.twoAmt1 != null &&
        !!d.twoCat2 &&
        d.twoAmt2 != null
      );
    case "tagChips":
      return (d.tagValues ?? []).length > 0;
    case "slider":
      return d.slider != null;
    case "seasonality":
      return d.affected != null;
  }
}

function toAnswer(def: QuestionDef, d: DraftValue): Answer | null {
  switch (def.input.kind) {
    case "text":
    case "longText":
      return d.text != null ? { kind: "text", value: d.text } : null;
    case "currency":
      return d.number != null ? { kind: "currency", value: d.number } : null;
    case "integer":
    case "decimal":
      return d.number != null ? { kind: "number", value: d.number } : null;
    case "radio":
      return d.radio != null ? { kind: "radio", value: d.radio } : null;
    case "expense":
      return d.expenseCategory != null && d.expenseAmount != null
        ? { kind: "expense", category: d.expenseCategory, amount: d.expenseAmount }
        : null;
    case "twoExpenses":
      return d.twoCat1 != null && d.twoAmt1 != null && d.twoCat2 != null && d.twoAmt2 != null
        ? {
            kind: "twoExpenses",
            first: { category: d.twoCat1, amount: d.twoAmt1 },
            second: { category: d.twoCat2, amount: d.twoAmt2 },
          }
        : null;
    case "tagChips":
      return { kind: "tagChips", values: d.tagValues ?? [] };
    case "slider":
      return { kind: "slider", value: d.slider ?? 0 };
    case "seasonality":
      return { kind: "seasonality", affected: !!d.affected, months: d.months ?? [] };
  }
}

export function Question({ id }: { id: QuestionId }) {
  const { state, answer, goBack, goToQuestion, goToSummary } = useApplication();
  const def = questions.find((q) => q.id === id);
  if (!def) return null;

  const [draft, setDraft] = useState<DraftValue>(() => initialDraft(def, state.answers[id]));
  const startTimeRef = useRef(Date.now());

  // Reset draft when question changes
  useEffect(() => {
    setDraft(initialDraft(def, state.answers[id]));
    startTimeRef.current = Date.now();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  function submit() {
    if (!isComplete(def!, draft)) return;
    const a = toAnswer(def!, draft);
    if (!a) return;
    const duration = Date.now() - startTimeRef.current;
    answer(id, a, duration);
    advance();
  }

  function handleHadToCheck() {
    const duration = Date.now() - startTimeRef.current;
    answer(id, { kind: "skipped" }, duration, { hadToCheck: true });
    advance();
  }

  function advance() {
    // Use the freshly-built next-state snapshot
    const nextState = {
      ...state,
      answers: { ...state.answers, [id]: toAnswer(def!, draft) ?? state.answers[id] },
    } as typeof state;
    const next = nextQuestion(nextState, id);
    if (next) goToQuestion(next);
    else goToSummary();
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ x: 60, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -60, opacity: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="py-12"
      >
        <div className="text-xs font-medium uppercase tracking-widest text-lendio-subtleGray">
          Question {def.topicNumber} of 22
        </div>
        <h2 className="mt-3 font-serif text-2xl font-light leading-snug text-lendio-dark sm:text-3xl">
          {def.prompt}
        </h2>
        {def.helper && (
          <p className="mt-2 text-sm text-lendio-subtleGray">{def.helper}</p>
        )}

        <div className="mt-8">{renderInput(def, draft, setDraft, submit)}</div>

        {def.canHaveToCheck && (
          <button
            type="button"
            onClick={handleHadToCheck}
            className="mt-4 text-sm text-lendio-subtleGray underline decoration-lendio-borderGray underline-offset-4 hover:text-lendio-blue"
          >
            I'd have to check that
          </button>
        )}

        <div className="mt-10 flex items-center gap-4">
          <button
            onClick={submit}
            disabled={!isComplete(def, draft)}
            className={`rounded-full px-8 py-3 text-base font-medium transition-colors ${
              isComplete(def, draft)
                ? "bg-lendio-blue text-white hover:bg-lendio-blueDark"
                : "cursor-not-allowed bg-lendio-borderGray text-lendio-subtleGray"
            }`}
          >
            Continue
          </button>
          {state.visitedQuestions.length > 1 && (
            <button
              type="button"
              onClick={goBack}
              className="text-sm text-lendio-subtleGray hover:text-lendio-blue"
            >
              ← Back
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function renderInput(
  def: QuestionDef,
  draft: DraftValue,
  setDraft: (d: DraftValue) => void,
  submit: () => void
) {
  const i = def.input;
  switch (i.kind) {
    case "text":
      return (
        <FreeText
          value={draft.text ?? ""}
          onChange={(s) => setDraft({ ...draft, text: s })}
          placeholder={i.placeholder}
          minChars={i.minChars}
        />
      );
    case "longText":
      return (
        <FreeText
          multiline
          value={draft.text ?? ""}
          onChange={(s) => setDraft({ ...draft, text: s })}
          placeholder={i.placeholder}
        />
      );
    case "currency":
      return (
        <CurrencyInput
          value={draft.number ?? null}
          onChange={(n) => setDraft({ ...draft, number: n })}
          onSubmit={submit}
          placeholder={i.placeholder}
        />
      );
    case "integer":
      return (
        <NumericInput
          value={draft.number ?? null}
          onChange={(n) => setDraft({ ...draft, number: n })}
          onSubmit={submit}
          placeholder={i.placeholder}
        />
      );
    case "decimal":
      return (
        <NumericInput
          value={draft.number ?? null}
          onChange={(n) => setDraft({ ...draft, number: n })}
          onSubmit={submit}
          allowDecimal
          placeholder={i.placeholder}
        />
      );
    case "radio":
      return (
        <RadioGroup
          value={draft.radio ?? null}
          onChange={(v) => setDraft({ ...draft, radio: v })}
          options={i.options}
        />
      );
    case "tagChips":
      return (
        <TagChips
          value={draft.tagValues ?? []}
          onChange={(vs) => setDraft({ ...draft, tagValues: vs })}
          options={i.options}
          allowOther={i.allowOther}
        />
      );
    case "expense":
      return (
        <ExpenseInput
          category={draft.expenseCategory ?? ""}
          amount={draft.expenseAmount ?? null}
          onCategory={(s) => setDraft({ ...draft, expenseCategory: s })}
          onAmount={(n) => setDraft({ ...draft, expenseAmount: n })}
        />
      );
    case "twoExpenses":
      return (
        <div className="space-y-3">
          <ExpenseInput
            category={draft.twoCat1 ?? ""}
            amount={draft.twoAmt1 ?? null}
            onCategory={(s) => setDraft({ ...draft, twoCat1: s })}
            onAmount={(n) => setDraft({ ...draft, twoAmt1: n })}
          />
          <ExpenseInput
            category={draft.twoCat2 ?? ""}
            amount={draft.twoAmt2 ?? null}
            onCategory={(s) => setDraft({ ...draft, twoCat2: s })}
            onAmount={(n) => setDraft({ ...draft, twoAmt2: n })}
          />
        </div>
      );
    case "slider":
      return (
        <Slider
          value={draft.slider ?? i.min}
          onChange={(n) => setDraft({ ...draft, slider: n })}
          min={i.min}
          max={i.max}
          step={i.step}
          unit={i.unit}
        />
      );
    case "seasonality":
      return (
        <SeasonalityInput
          affected={!!draft.affected}
          months={draft.months ?? []}
          onChange={(affected, months) => setDraft({ ...draft, affected, months })}
        />
      );
  }
}
