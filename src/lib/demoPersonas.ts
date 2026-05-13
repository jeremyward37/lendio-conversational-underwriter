import type { Answer, QuestionId } from "../state/types";

export interface Persona {
  id: string;
  name: string;
  blurb: string;
  expectedOutcome: "high" | "mixed" | "decline";
  answers: Partial<Record<QuestionId, Answer>>;
}

function txt(value: string): Answer {
  return { kind: "text", value };
}
function num(value: number): Answer {
  return { kind: "number", value };
}
function cur(value: number): Answer {
  return { kind: "currency", value };
}
function rad(value: string): Answer {
  return { kind: "radio", value };
}
function exp(category: string, amount: number): Answer {
  return { kind: "expense", category, amount };
}
function two(
  c1: string,
  a1: number,
  c2: string,
  a2: number
): Answer {
  return { kind: "twoExpenses", first: { category: c1, amount: a1 }, second: { category: c2, amount: a2 } };
}
function chips(values: string[]): Answer {
  return { kind: "tagChips", values };
}
function slide(value: number): Answer {
  return { kind: "slider", value };
}
function season(affected: boolean, months: string[]): Answer {
  return { kind: "seasonality", affected, months };
}

export const personas: Persona[] = [
  {
    id: "marisol",
    name: "Marisol's Bakery (Clean Offer)",
    blurb: "Established bakery with consistent revenue and modest expansion plans.",
    expectedOutcome: "high",
    answers: {
      A1: txt("1820 Pearl St, Boulder CO 80302"),
      A2: num(6),
      A3: num(4),
      A4: txt("Neighborhood bakery — pastries, coffee, custom cakes."),
      A5a: rad("commercial"),
      A5b: rad("lease"),
      A5c: cur(3800),
      B1: num(4),
      B2: num(3),
      B3: rad("grown"),
      C1: cur(48000),
      C2: cur(14),
      C3: num(3400),
      C4: exp("Payroll", 18000),
      C5: two("Rent", 3800, "Ingredients", 9000),
      C6: rad("left_over"),
      C7: season(true, ["Jan", "Feb"]),
      D1: rad("a_little_better"),
      D2: rad("one_or_two"),
      D3: slide(0),
      D4: rad("na"),
      E1a: rad("yes"),
      E1b: rad("paid_off"),
      E2a: rad("yes"),
      E2b: cur(1400),
      E3a: rad("yes"),
      E3b: rad("balance"),
      E4: rad("no"),
      F1: chips(["equipment", "expansion"]),
      F1b: { kind: "text", value: "We've been saving toward it; the payment fits in our current margins." },
      F2: { kind: "text", value: "Within a month or two — that works for our cash flow." },
      F3a: cur(45000),
      F3b: { kind: "text", value: "$38K for the equipment, $7K for the install and tile work — got quotes." },
    },
  },
  {
    id: "quickmove",
    name: "Quick Move LLC (Clarification)",
    blurb: "Local moving company with shrinking headcount and elevated debt service.",
    expectedOutcome: "mixed",
    answers: {
      A1: txt("4400 W Industrial Pkwy, Phoenix AZ 85037"),
      A2: num(2),
      A3: num(1),
      A4: txt("Local moving company."),
      A5a: rad("commercial"),
      A5b: rad("lease"),
      A5c: cur(4200),
      B1: num(6),
      B2: num(0),
      B3: rad("shrunk"),
      C1: cur(38000),
      C2: cur(700),
      C3: num(55),
      C4: exp("Payroll", 20000),
      C5: two("Rent", 4200, "Fuel", 4800),
      C6: rad("break_even"),
      C7: season(false, []),
      D1: rad("a_little_worse"),
      D2: rad("multiple"),
      D3: slide(10),
      D4: rad("some"),
      E1a: rad("yes"),
      E1b: rad("both"),
      E2a: rad("yes"),
      E2b: cur(3100),
      E3a: rad("yes"),
      E3b: rad("maxed"),
      E4: rad("no"),
      F1: chips(["catch_up", "payroll"]),
      F1b: { kind: "text", value: "Honestly it would be tight; we'd be making it work month to month." },
      F2: { kind: "text", value: "We'd want a 30-day grace if possible — June is when bookings pick up." },
      F3a: cur(50000),
      F3b: { kind: "text", value: "$50K should give us breathing room." },
    },
  },
  {
    id: "gleampro",
    name: "GleamPro Detail Studio (Structural Decline)",
    blurb: "Mobile detailer whose stated revenue can't be reconciled with the rest of the math.",
    expectedOutcome: "decline",
    answers: {
      A1: txt("220 N Main, Anytown TX"),
      A2: num(1),
      A3: num(1),
      A4: txt("Mobile car detailing and exterior cleaning."),
      A5a: rad("home"),
      B1: num(1),
      B2: num(0),
      B3: rad("same"),
      C1: cur(180000),
      C2: cur(200),
      C3: num(30),
      C4: exp("Supplies", 400),
      C5: two("Gas", 300, "Phone", 80),
      C6: rad("left_over"),
      C7: season(false, []),
      D1: rad("a_lot_better"),
      D2: rad("none"),
      D3: slide(30),
      D4: rad("plenty"),
      E1a: rad("no"),
      E2a: rad("no"),
      E3a: rad("yes"),
      E3b: rad("pay_off"),
      E4: rad("no"),
      F1: chips(["expansion"]),
      F1b: { kind: "text", value: "It would help us scale." },
      F2: { kind: "text", value: "Soon." },
      F3a: cur(200000),
      F3b: { kind: "text", value: "It would help us grow." },
    },
  },
];
