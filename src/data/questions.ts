import type { ApplicationState, QuestionId } from "../state/types";

// Branching is driven by data on the question itself. Each question optionally returns either
// "next" (use the natural order) or a specific next QuestionId, or "skip" to skip this question
// entirely (used for the conditional E* / A5* / C7-months / etc. branches).

export type QuestionDef = {
  id: QuestionId;
  topicNumber: number; // 1..22 (for the "Question X of 22" header)
  prompt: string;
  helper?: string;
  input:
    | { kind: "currency"; placeholder?: string }
    | { kind: "integer"; placeholder?: string }
    | { kind: "decimal"; placeholder?: string }
    | { kind: "text"; minChars?: number; placeholder?: string }
    | { kind: "longText"; placeholder?: string }
    | { kind: "radio"; options: { value: string; label: string }[] }
    | { kind: "tagChips"; options: { value: string; label: string }[]; allowOther?: boolean }
    | { kind: "expense" }
    | { kind: "twoExpenses" }
    | { kind: "slider"; min: number; max: number; step: number; unit: "%" }
    | { kind: "seasonality" };
  // When true, the question is conditionally shown — see shouldShow.
  conditional?: boolean;
  shouldShow?: (state: ApplicationState) => boolean;
  canHaveToCheck?: boolean;
};

export const questions: QuestionDef[] = [
  {
    id: "A1",
    topicNumber: 1,
    prompt: "What is your business's street address?",
    helper: "Just the address — no need to include the business name.",
    input: { kind: "text", placeholder: "123 Main St, City, State ZIP" },
  },
  {
    id: "A2",
    topicNumber: 2,
    prompt:
      "How long has your business been operating in total — including any time before this location?",
    helper: "Years and partial years are fine — e.g., 2.5.",
    input: { kind: "decimal", placeholder: "Years" },
  },
  {
    id: "A3",
    topicNumber: 3,
    prompt: "How long have you been at your current location?",
    input: { kind: "decimal", placeholder: "Years" },
  },
  {
    id: "A4",
    topicNumber: 4,
    prompt: "What does your business do? Describe it in one or two sentences.",
    input: { kind: "longText", placeholder: "We run a..." },
  },
  {
    id: "A5a",
    topicNumber: 5,
    prompt: "Do you operate from a commercial space, work from home, or work in the field?",
    input: {
      kind: "radio",
      options: [
        { value: "commercial", label: "Commercial space" },
        { value: "home", label: "Home-based" },
        { value: "field", label: "Field-based" },
      ],
    },
  },
  {
    id: "A5b",
    topicNumber: 5,
    prompt: "Do you own or lease that space?",
    input: {
      kind: "radio",
      options: [
        { value: "own", label: "Own" },
        { value: "lease", label: "Lease" },
      ],
    },
    conditional: true,
    shouldShow: (s) => s.answers.A5a?.kind === "radio" && s.answers.A5a.value === "commercial",
  },
  {
    id: "A5c",
    topicNumber: 5,
    prompt: "Roughly how much is your monthly rent or lease payment?",
    helper: "Take your best estimate — it doesn't need to be exact.",
    input: { kind: "currency" },
    conditional: true,
    shouldShow: (s) => s.answers.A5b?.kind === "radio" && s.answers.A5b.value === "lease",
    canHaveToCheck: true,
  },
  {
    id: "B1",
    topicNumber: 6,
    prompt: "How many people work in your business full-time, including yourself?",
    input: { kind: "integer" },
    canHaveToCheck: true,
  },
  {
    id: "B2",
    topicNumber: 7,
    prompt: "How many part-time employees do you have?",
    helper: "If none, just enter 0.",
    input: { kind: "integer" },
  },
  {
    id: "B3",
    topicNumber: 8,
    prompt:
      "Over the past two years, have your staffing levels grown, stayed about the same, or shrunk?",
    input: {
      kind: "radio",
      options: [
        { value: "grown", label: "Grown" },
        { value: "same", label: "About the same" },
        { value: "shrunk", label: "Shrunk" },
      ],
    },
  },
  {
    id: "C1",
    topicNumber: 9,
    prompt:
      "Thinking about a typical month — not your best, not your worst — roughly how much money comes into the business?",
    helper: "Take your best guess — it doesn't need to be exact.",
    input: { kind: "currency" },
    canHaveToCheck: true,
  },
  {
    id: "C2",
    topicNumber: 10,
    prompt:
      "Think about your most common type of sale or job. What does a typical one look like in dollar terms?",
    input: { kind: "currency" },
    canHaveToCheck: true,
  },
  {
    id: "C3",
    topicNumber: 11,
    prompt: "Roughly how many of those do you handle in a month?",
    input: { kind: "integer" },
    canHaveToCheck: true,
  },
  {
    id: "C4",
    topicNumber: 12,
    prompt: "What is your single largest monthly expense?",
    helper: "Tell us the category and the rough amount.",
    input: { kind: "expense" },
    canHaveToCheck: true,
  },
  {
    id: "C5",
    topicNumber: 13,
    prompt: "What are the next two biggest ongoing expenses?",
    input: { kind: "twoExpenses" },
    canHaveToCheck: true,
  },
  {
    id: "C6",
    topicNumber: 14,
    prompt:
      "After all your expenses in a typical month, does the business usually have money left over, break roughly even, or require you to dip into reserves or personal funds?",
    input: {
      kind: "radio",
      options: [
        { value: "left_over", label: "Money left over" },
        { value: "break_even", label: "About break even" },
        { value: "dipping", label: "Dipping into reserves" },
      ],
    },
  },
  {
    id: "C7",
    topicNumber: 15,
    prompt: "Is your business affected by seasonality? If so, what are your strongest and slowest months?",
    input: { kind: "seasonality" },
  },
  {
    id: "D1",
    topicNumber: 16,
    prompt: "Compared to the same time last year, is business better, about the same, or not as good?",
    input: {
      kind: "radio",
      options: [
        { value: "a_lot_better", label: "A lot better" },
        { value: "a_little_better", label: "A little better" },
        { value: "about_the_same", label: "About the same" },
        { value: "a_little_worse", label: "A little worse" },
        { value: "a_lot_worse", label: "A lot worse" },
      ],
    },
  },
  {
    id: "D2",
    topicNumber: 17,
    prompt:
      "Have you had any months in the past year where making payroll or rent was a real challenge?",
    input: {
      kind: "radio",
      options: [
        { value: "none", label: "No, not really" },
        { value: "one_or_two", label: "One or two tough months" },
        { value: "multiple", label: "Yes, multiple times" },
      ],
    },
  },
  {
    id: "D3",
    topicNumber: 18,
    prompt: "What percentage of your total business comes from your single largest customer or client?",
    helper: "Drag the slider or type a number. If you sell to consumers, leave it at 0.",
    input: { kind: "slider", min: 0, max: 100, step: 1, unit: "%" },
  },
  {
    id: "D4",
    topicNumber: 19,
    prompt: "Do you have work or orders lined up for the next 30–60 days?",
    input: {
      kind: "radio",
      options: [
        { value: "plenty", label: "Yes, plenty" },
        { value: "some", label: "Some" },
        { value: "not_really", label: "Not really" },
        { value: "na", label: "Doesn't apply to my business" },
      ],
    },
  },
  {
    id: "E1a",
    topicNumber: 20,
    prompt:
      "Have you ever borrowed money for this business before — from any source, including a bank, online lender, business credit card, or family member?",
    input: {
      kind: "radio",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
      ],
    },
  },
  {
    id: "E1b",
    topicNumber: 20,
    prompt: "Did you pay that off, is it still outstanding, or both?",
    input: {
      kind: "radio",
      options: [
        { value: "paid_off", label: "Paid off" },
        { value: "outstanding", label: "Still outstanding" },
        { value: "both", label: "Both" },
      ],
    },
    conditional: true,
    shouldShow: (s) => s.answers.E1a?.kind === "radio" && s.answers.E1a.value === "yes",
  },
  {
    id: "E2a",
    topicNumber: 21,
    prompt:
      "Right now, do you have any outstanding business loans, lines of credit, or cash advances?",
    input: {
      kind: "radio",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
      ],
    },
  },
  {
    id: "E2b",
    topicNumber: 21,
    prompt:
      "Without looking anything up, roughly what do you pay in total toward those per month?",
    input: { kind: "currency" },
    conditional: true,
    shouldShow: (s) => s.answers.E2a?.kind === "radio" && s.answers.E2a.value === "yes",
    canHaveToCheck: true,
  },
  {
    id: "E3a",
    topicNumber: 22,
    prompt: "Do you have a business credit card?",
    input: {
      kind: "radio",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
      ],
    },
  },
  {
    id: "E3b",
    topicNumber: 22,
    prompt:
      "Without looking at a statement, do you typically pay it off in full, carry a balance, or has it gotten to a place you'd consider pretty maxed out?",
    input: {
      kind: "radio",
      options: [
        { value: "pay_off", label: "Pay it off in full" },
        { value: "balance", label: "Carry a balance" },
        { value: "maxed", label: "Pretty maxed out" },
      ],
    },
    conditional: true,
    shouldShow: (s) => s.answers.E3a?.kind === "radio" && s.answers.E3a.value === "yes",
  },
  {
    id: "E4",
    topicNumber: 22,
    prompt:
      "Have you ever had a business close, or had significant financial difficulty with a prior business?",
    input: {
      kind: "radio",
      options: [
        { value: "no", label: "No" },
        { value: "yes", label: "Yes" },
      ],
    },
  },
  {
    id: "F1",
    topicNumber: 22,
    prompt: "What specifically do you plan to use this loan for?",
    helper: "Pick everything that applies.",
    input: {
      kind: "tagChips",
      allowOther: true,
      options: [
        { value: "equipment", label: "Equipment" },
        { value: "inventory", label: "Inventory" },
        { value: "working_capital", label: "Working capital" },
        { value: "hiring", label: "Hiring" },
        { value: "expansion", label: "Expansion / new location" },
        { value: "catch_up", label: "Catch up on bills" },
        { value: "payroll", label: "Cover payroll" },
      ],
    },
  },
  {
    id: "F1b",
    topicNumber: 22,
    prompt: "How does taking on this loan payment fit into your monthly budget?",
    input: { kind: "longText", placeholder: "A few sentences is fine." },
  },
  {
    id: "F2",
    topicNumber: 22,
    prompt:
      "When do you expect to need to start making payments, and does that timing work for your cash flow?",
    input: { kind: "longText" },
  },
  {
    id: "F3a",
    topicNumber: 22,
    prompt: "Roughly how much do you want to borrow?",
    input: { kind: "currency" },
    canHaveToCheck: true,
  },
  {
    id: "F3b",
    topicNumber: 22,
    prompt: "Where did you get that number from?",
    input: { kind: "longText" },
  },
];

// Compute the next question to show, respecting branching.
export function nextQuestion(state: ApplicationState, fromId: QuestionId | null): QuestionId | null {
  const startIdx = fromId == null ? 0 : questions.findIndex((q) => q.id === fromId) + 1;
  for (let i = startIdx; i < questions.length; i++) {
    const q = questions[i];
    if (!q.conditional) return q.id;
    if (q.shouldShow && q.shouldShow(state)) return q.id;
  }
  return null;
}

export function topicNumberFor(qid: QuestionId): number {
  return questions.find((q) => q.id === qid)?.topicNumber ?? 1;
}

export function totalTopics(): number {
  // The spec says the borrower sees 22 topics.
  return 22;
}
