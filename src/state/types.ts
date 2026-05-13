// Types for the application state and the underwriter readout (see Section 10.1 of the spec).

export type QuestionId =
  | "A1"
  | "A2"
  | "A3"
  | "A4"
  | "A5a"
  | "A5b"
  | "A5c"
  | "B1"
  | "B2"
  | "B3"
  | "C1"
  | "C2"
  | "C3"
  | "C4"
  | "C5"
  | "C6"
  | "C7"
  | "D1"
  | "D2"
  | "D3"
  | "D4"
  | "E1a"
  | "E1b"
  | "E2a"
  | "E2b"
  | "E3a"
  | "E3b"
  | "E4"
  | "F1"
  | "F1b"
  | "F2"
  | "F3a"
  | "F3b";

export type Industry =
  | "restaurant"
  | "retail"
  | "construction"
  | "trades"
  | "professional"
  | "healthcare"
  | "manufacturing"
  | "trucking"
  | "auto"
  | "other";

export type Answer =
  | { kind: "text"; value: string }
  | { kind: "number"; value: number }
  | { kind: "currency"; value: number }
  | { kind: "radio"; value: string }
  | { kind: "expense"; category: string; amount: number }
  | {
      kind: "twoExpenses";
      first: { category: string; amount: number };
      second: { category: string; amount: number };
    }
  | { kind: "tagChips"; values: string[]; freeText?: string }
  | { kind: "slider"; value: number }
  | { kind: "seasonality"; affected: boolean; months: string[] }
  | { kind: "skipped" }; // "I'd have to check that"

export interface BehaviorState {
  timePerQuestion: Partial<Record<QuestionId, number>>;
  revisionsCount: number;
  hadToCheckCount: number;
  hadToCheckOnBasics: number;
  hesitationFlags: number;
}

export interface DerivedState {
  industry: Industry;
  seemsCommercialAddress: boolean;
}

export interface ApplicationState {
  // Navigation
  step: "welcome" | "question" | "summary";
  currentQuestionId: QuestionId | null;
  visitedQuestions: QuestionId[]; // ordered history for Back navigation
  answers: Partial<Record<QuestionId, Answer>>;
  behavior: BehaviorState;
  derived: DerivedState;
}

// ---- Underwriter view types ----

export type CheckId =
  | "revenueTriangulation"
  | "trajectoryCoherence"
  | "debtBurden"
  | "employeeRevenue"
  | "rentRevenue";

export interface CheckResult {
  status: "pending" | "green" | "yellow" | "red";
  headline: string;
  detail: string;
}

export type FlagSeverity = "yellow" | "red";

export interface Flag {
  id: string;
  severity: FlagSeverity;
  label: string;
  explanation: string;
  followUp: string;
}

export interface BehavioralReadout {
  label: string;
  value: string;
  status: "ok" | "warn";
}

export type ConfidenceState = "listening" | "high" | "mixed" | "decline";

export interface UnderwriterState {
  confidence: ConfidenceState;
  rationale: string;
  recommendedLoan: number | null;
  loanFormula: {
    revenue: number;
    tibMult: number;
    healthFactor: number;
  } | null;
  triangulation: {
    r1: number | null;
    r2: number | null;
    r3: number | null;
    estimate: number | null;
    convergence: "tight" | "loose" | "diverged" | "pending";
  };
  checks: Record<CheckId, CheckResult>;
  flags: Flag[];
  behavioralReadout: BehavioralReadout[];
  derived: DerivedState;
}
