// Pure scoring engine. Takes the full application state and returns the underwriter view.
// Called on every answer submission.

import {
  expenseToRevenueRatio,
  payrollFloor,
  rentRevenueRatio,
  revenuePerEmployee,
} from "./benchmarks";
import type {
  ApplicationState,
  CheckId,
  CheckResult,
  Flag,
  Industry,
  UnderwriterState,
} from "../state/types";

// ---- Helpers to read raw answers ----

function asCurrency(a: ApplicationState["answers"][keyof ApplicationState["answers"]]): number | null {
  if (!a) return null;
  if (a.kind === "currency") return a.value;
  if (a.kind === "number") return a.value;
  return null;
}

function asInt(a: ApplicationState["answers"][keyof ApplicationState["answers"]]): number | null {
  if (!a) return null;
  if (a.kind === "number") return a.value;
  return null;
}

function asRadio(a: ApplicationState["answers"][keyof ApplicationState["answers"]]): string | null {
  if (!a) return null;
  if (a.kind === "radio") return a.value;
  return null;
}

function asText(a: ApplicationState["answers"][keyof ApplicationState["answers"]]): string | null {
  if (!a) return null;
  if (a.kind === "text") return a.value;
  return null;
}

function asSlider(
  a: ApplicationState["answers"][keyof ApplicationState["answers"]]
): number | null {
  if (!a) return null;
  if (a.kind === "slider") return a.value;
  return null;
}

function asExpense(
  a: ApplicationState["answers"][keyof ApplicationState["answers"]]
): { category: string; amount: number } | null {
  if (!a) return null;
  if (a.kind === "expense") return { category: a.category, amount: a.amount };
  return null;
}

function asTwoExpenses(
  a: ApplicationState["answers"][keyof ApplicationState["answers"]]
): { first: { category: string; amount: number }; second: { category: string; amount: number } } | null {
  if (!a) return null;
  if (a.kind === "twoExpenses") return { first: a.first, second: a.second };
  return null;
}

function asTagChips(
  a: ApplicationState["answers"][keyof ApplicationState["answers"]]
): string[] | null {
  if (!a) return null;
  if (a.kind === "tagChips") return a.values;
  return null;
}

// ---- Direction / classification helpers ----

function trajectoryDir(d1: string | null): "up" | "flat" | "down" | null {
  if (!d1) return null;
  if (d1.startsWith("a_lot_better") || d1 === "a_little_better") return "up";
  if (d1 === "about_the_same") return "flat";
  return "down";
}

function headcountDir(b3: string | null): "up" | "flat" | "down" | null {
  if (!b3) return null;
  if (b3 === "grown") return "up";
  if (b3 === "same") return "flat";
  return "down";
}

function loanPurposeClass(
  f1: string[] | null
): "growth" | "working_capital" | "distress" | null {
  if (!f1 || f1.length === 0) return null;
  const distressTags = ["catch_up", "payroll"];
  const growthTags = ["equipment", "expansion", "hiring", "inventory"];
  if (f1.some((t) => distressTags.includes(t))) return "distress";
  if (f1.some((t) => growthTags.includes(t))) return "growth";
  return "working_capital";
}

// ---- Time in business multiplier ----
function tibMult(years: number | null): number {
  if (years == null) return 1.0;
  if (years < 1) return 0.5;
  if (years < 3) return 1.0;
  if (years < 7) return 1.5;
  return 2.0;
}

// ---- Triangulation ----

function median(values: number[]): number {
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 === 0 ? (v[mid - 1] + v[mid]) / 2 : v[mid];
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

interface Triangulation {
  r1: number | null;
  r2: number | null;
  r3: number | null;
  estimate: number | null;
  convergence: "tight" | "loose" | "diverged" | "pending";
  maxDivergencePct: number;
}

function triangulate(args: {
  r1: number | null;
  r2: number | null;
  r3: number | null;
}): Triangulation {
  const present = [args.r1, args.r2, args.r3].filter((v): v is number => v != null && v > 0);
  if (present.length === 0) {
    return { ...args, estimate: null, convergence: "pending", maxDivergencePct: 0 };
  }
  if (present.length === 1) {
    return { ...args, estimate: present[0], convergence: "loose", maxDivergencePct: 0 };
  }

  const med = median(present);
  const divergences = present.map((v) => Math.abs(v - med) / med);
  const maxDiv = Math.max(...divergences);

  if (present.length >= 2 && maxDiv <= 0.3) {
    const estimate = present.length === 3 ? med : mean(present);
    return { ...args, estimate, convergence: "tight", maxDivergencePct: maxDiv };
  }
  if (maxDiv > 0.5) {
    // Skew toward the low estimate when one value diverges substantially.
    const estimate = Math.min(...present);
    return { ...args, estimate, convergence: "diverged", maxDivergencePct: maxDiv };
  }
  // 30–50% diverged: loose, use median
  return { ...args, estimate: med, convergence: "loose", maxDivergencePct: maxDiv };
}

// ---- Main scoring function ----

export function score(state: ApplicationState): UnderwriterState {
  const a = state.answers;
  const industry: Industry = state.derived.industry;

  // Raw values
  const yearsInBusiness = asCurrency(a["A2"]);
  const description = asText(a["A4"]) ?? "";
  const spaceType = asRadio(a["A5a"]); // commercial / home / field
  const ownLease = asRadio(a["A5b"]); // own / lease
  const rent = asCurrency(a["A5c"]) ?? 0;
  const ft = asInt(a["B1"]) ?? 0;
  const pt = asInt(a["B2"]) ?? 0;
  const headcountTrendRaw = asRadio(a["B3"]);
  const r1 = asCurrency(a["C1"]);
  const ticket = asCurrency(a["C2"]);
  const vol = asInt(a["C3"]);
  const r2 = ticket != null && vol != null && ticket > 0 && vol > 0 ? ticket * vol : null;
  const exp1 = asExpense(a["C4"]);
  const exp2 = asTwoExpenses(a["C5"]);
  // We will double-count payroll and rent if the borrower's stated C4/C5 categories
  // overlap with values already derived from B1/B2 (payroll) and A5c (rent). Filter them
  // out of the "other expenses" sum, since we account for them separately.
  const allExpenseLines = [exp1, exp2?.first, exp2?.second].filter(
    (e): e is { category: string; amount: number } => !!e
  );
  function isPayrollLine(cat: string): boolean {
    const c = cat.toLowerCase();
    return c.includes("payroll") || c.includes("wages") || c.includes("salaries") || c.includes("staff");
  }
  function isRentLine(cat: string): boolean {
    const c = cat.toLowerCase();
    return c.includes("rent") || c.includes("lease") || c.includes("mortgage");
  }
  const statedPayroll = allExpenseLines
    .filter((e) => isPayrollLine(e.category))
    .reduce((s, e) => s + e.amount, 0);
  const statedRent = allExpenseLines
    .filter((e) => isRentLine(e.category))
    .reduce((s, e) => s + e.amount, 0);
  const otherExpenseSum = allExpenseLines
    .filter((e) => !isPayrollLine(e.category) && !isRentLine(e.category))
    .reduce((s, e) => s + e.amount, 0);
  const expenseSum = otherExpenseSum; // legacy alias for the older flag-detail strings
  const c6 = asRadio(a["C6"]);
  const d1 = asRadio(a["D1"]);
  const d2 = asRadio(a["D2"]);
  const d3 = asSlider(a["D3"]);
  const d4 = asRadio(a["D4"]);
  const e2a = asRadio(a["E2a"]);
  const existingDebtService = e2a === "yes" ? asCurrency(a["E2b"]) ?? 0 : 0;
  const e3a = asRadio(a["E3a"]);
  const e3b = asRadio(a["E3b"]);
  const e4 = asRadio(a["E4"]);
  const purposeTags = asTagChips(a["F1"]);
  const requestedAmount = asCurrency(a["F3a"]);

  // R3 — expense-floor revenue estimate.
  // Use max(headcount-derived payroll, borrower-stated payroll) to avoid undercounting,
  // and max(A5c rent, stated rent) for the same reason; then add other expenses.
  const haveExpenseFloor = !!(exp1 || exp2);
  let r3: number | null = null;
  if (haveExpenseFloor) {
    const derivedPayroll = payrollFloor(industry, ft, pt);
    const effectivePayroll = Math.max(derivedPayroll, statedPayroll);
    const a5cRent = spaceType === "commercial" && ownLease === "lease" ? rent : 0;
    const effectiveRent = Math.max(a5cRent, statedRent);
    const floor = effectivePayroll + effectiveRent + otherExpenseSum;
    const ratio = expenseToRevenueRatio[industry];
    if (floor > 0 && ratio > 0) r3 = floor / ratio;
  }

  const tri = triangulate({ r1, r2, r3 });

  // ---- Build the five checks ----
  const checks: Record<CheckId, CheckResult> = {
    revenueTriangulation: pendingCheck("R1 / R2 / R3 not yet available"),
    trajectoryCoherence: pendingCheck("Awaiting trajectory + purpose answers"),
    debtBurden: pendingCheck("Awaiting revenue + expense + debt info"),
    employeeRevenue: pendingCheck("Awaiting headcount + revenue"),
    rentRevenue: pendingCheck("Awaiting rent + revenue"),
  };

  const flags: Flag[] = [];

  // --- Check 1: Revenue Triangulation ---
  if (r1 != null && r2 != null && r3 != null) {
    const divPct = Math.round(tri.maxDivergencePct * 100);
    if (tri.convergence === "tight") {
      checks.revenueTriangulation = {
        status: "green",
        headline: `R1 / R2 / R3 converge within ${divPct}%`,
        detail: `R1 self-report $${fmt(r1)}/mo, R2 unit-econ $${fmt(r2)}/mo, R3 expense-floor $${fmt(
          r3
        )}/mo. Triangulated estimate $${fmt(tri.estimate!)}/mo.`,
      };
    } else if (tri.convergence === "loose") {
      checks.revenueTriangulation = {
        status: "yellow",
        headline: `R1 / R2 / R3 spread by ${divPct}%`,
        detail: `Three estimates loosely agree but not within tolerance. Using $${fmt(
          tri.estimate!
        )}/mo, weighted slightly low.`,
      };
      flags.push({
        id: "tri-loose",
        severity: "yellow",
        label: "Revenue estimates loosely aligned",
        explanation: `Self-reported $${fmt(r1)}, unit-economics $${fmt(r2)}, and expense-floor $${fmt(
          r3
        )} diverge by up to ${divPct}%. Worth a clarifying question.`,
        followUp:
          "When you said your typical month is around that amount — are there months that look very different? What does a slow month look like?",
      });
    } else if (tri.convergence === "diverged") {
      checks.revenueTriangulation = {
        status: "red",
        headline: `R1 / R2 / R3 diverge by ${divPct}%`,
        detail: `Material mismatch between self-reported revenue and the unit-economics / expense-floor signals. Triangulated estimate floored at $${fmt(
          tri.estimate!
        )}/mo.`,
      };
      flags.push({
        id: "tri-diverged",
        severity: "red",
        label: "Revenue triangulation diverges materially",
        explanation: `Self-reported revenue ($${fmt(r1)}) is hard to reconcile with the unit-economics ($${fmt(
          r2
        )}) and the expense floor ($${fmt(r3)}). The math implies a substantially smaller business.`,
        followUp:
          "Help me square these numbers — your typical-month revenue and your typical ticket × volume don't quite line up. Can you walk me through how a normal month actually works?",
      });
    }
  } else if (r1 != null || r2 != null || r3 != null) {
    checks.revenueTriangulation = {
      status: "pending",
      headline: "Partial revenue picture",
      detail: "Need C1 (self-report), C2 × C3 (unit econ), and C4–C5 (expenses) to triangulate.",
    };
  }

  // --- Check 4: Employee-to-Revenue Sanity ---
  // We sanity-check against the borrower's *self-reported* monthly revenue (R1) when
  // available, since the point of the check is to spot inconsistencies in the claim
  // itself. Fall back to the triangulated estimate when R1 is missing.
  const totalFte = ft + pt * 0.5;
  const revForFteCheck = r1 != null && r1 > 0 ? r1 : tri.estimate;
  if (revForFteCheck != null && totalFte > 0) {
    const annualRev = revForFteCheck * 12;
    const perFte = annualRev / totalFte;
    const [lo, hi] = revenuePerEmployee[industry];
    const inBand = perFte >= lo && perFte <= hi;
    // Spec: ±25% outside the band is yellow; beyond that is red.
    const offHigh = perFte > hi * 1.25;
    const offLow = perFte < lo * 0.75;
    if (inBand) {
      checks.employeeRevenue = {
        status: "green",
        headline: `Revenue per FTE $${fmt(Math.round(perFte))}/yr — within ${industry} benchmark`,
        detail: `Benchmark $${fmt(lo)}–$${fmt(hi)}/yr per FTE.`,
      };
    } else if (offHigh || offLow) {
      checks.employeeRevenue = {
        status: "red",
        headline: `Revenue per FTE $${fmt(Math.round(perFte))}/yr — far outside ${industry} band`,
        detail: `Benchmark $${fmt(lo)}–$${fmt(hi)}/yr. Implies the headcount or revenue figure is materially off.`,
      };
      flags.push({
        id: "emp-rev-red",
        severity: "red",
        label: "Headcount and revenue imply an implausible per-employee figure",
        explanation: `At ${totalFte} FTE-equivalent and the stated revenue, each employee would generate $${fmt(
          Math.round(perFte)
        )}/yr — well outside the ${industry} band ($${fmt(lo)}–$${fmt(hi)}).`,
        followUp:
          "It looks like your employee count and revenue might imply a pretty unusual margin — can you tell me more about how the numbers work in your business?",
      });
    } else {
      checks.employeeRevenue = {
        status: "yellow",
        headline: `Revenue per FTE $${fmt(Math.round(perFte))}/yr — outside ${industry} band`,
        detail: `Benchmark $${fmt(lo)}–$${fmt(hi)}/yr. Off by less than 50%, recoverable.`,
      };
      flags.push({
        id: "emp-rev-yellow",
        severity: "yellow",
        label: "Revenue / employee outside normal band",
        explanation: `Revenue per FTE is $${fmt(Math.round(perFte))}/yr (benchmark $${fmt(lo)}–$${fmt(
          hi
        )}). Could be a strong or thin operation — worth confirming.`,
        followUp:
          "Your headcount and revenue suggest your margin profile is unusual for your industry — can you walk me through where your costs go?",
      });
    }
  }

  // --- Check 5: Rent-to-Revenue Ratio ---
  if (rent > 0 && tri.estimate != null && spaceType === "commercial" && ownLease === "lease") {
    const ratio = rent / tri.estimate;
    const [lo, hi] = rentRevenueRatio[industry];
    const pct = Math.round(ratio * 100);
    if (ratio >= lo && ratio <= hi) {
      checks.rentRevenue = {
        status: "green",
        headline: `Rent = ${pct}% of revenue — within ${industry} norm`,
        detail: `Benchmark ${Math.round(lo * 100)}–${Math.round(hi * 100)}%.`,
      };
    } else if (ratio <= hi * 1.5) {
      checks.rentRevenue = {
        status: "yellow",
        headline: `Rent = ${pct}% of revenue — outside ${industry} norm`,
        detail: `Benchmark ${Math.round(lo * 100)}–${Math.round(hi * 100)}%.`,
      };
      flags.push({
        id: "rent-rev-yellow",
        severity: "yellow",
        label: "Rent-to-revenue ratio outside normal band",
        explanation: `Rent is ${pct}% of monthly revenue (benchmark ${Math.round(lo * 100)}–${Math.round(
          hi * 100
        )}% for ${industry}).`,
        followUp:
          "Your rent looks high relative to revenue — has your space or your revenue changed meaningfully recently?",
      });
    } else {
      checks.rentRevenue = {
        status: "red",
        headline: `Rent = ${pct}% of revenue — far outside band`,
        detail: `Benchmark ${Math.round(lo * 100)}–${Math.round(hi * 100)}%.`,
      };
      flags.push({
        id: "rent-rev-red",
        severity: "red",
        label: "Rent dwarfs revenue",
        explanation: `Rent is ${pct}% of monthly revenue — far above the ${industry} band.`,
        followUp:
          "Your rent appears to be a very large share of revenue — can you tell me how the business covers it month to month?",
      });
    }
  }

  // --- Check 3: Debt Burden ---
  if (tri.estimate != null && haveExpenseFloor) {
    // Health factor for capacity is influenced by C6 / D2
    let capacityFactor = 0.2;
    if (c6 === "left_over") capacityFactor = 0.25;
    if (c6 === "dipping") capacityFactor = 0.15;
    const availableForDebt = tri.estimate * capacityFactor;
    const newCapacity = availableForDebt - existingDebtService;
    if (newCapacity <= 0) {
      checks.debtBurden = {
        status: "red",
        headline: "No room for additional debt service",
        detail: `Estimated debt-service capacity $${fmt(
          Math.round(availableForDebt)
        )} − existing $${fmt(existingDebtService)} = $${fmt(Math.round(newCapacity))}/mo.`,
      };
      flags.push({
        id: "debt-red",
        severity: "red",
        label: "Existing debt service consumes available capacity",
        explanation: `At the triangulated revenue, the business already commits roughly all of its debt-service capacity to existing obligations.`,
        followUp:
          "It looks like your current monthly debt payments are stretched — is there flexibility on any of those or upcoming payoffs?",
      });
    } else if (
      newCapacity < 0.05 * tri.estimate ||
      existingDebtService > 0.05 * tri.estimate
    ) {
      // Either thin remaining headroom, OR existing debt service is already > 5% of revenue.
      checks.debtBurden = {
        status: "yellow",
        headline:
          existingDebtService > 0.05 * tri.estimate
            ? `Existing debt service is ${Math.round(
                (existingDebtService / tri.estimate) * 100
              )}% of revenue`
            : `Tight: ~$${fmt(Math.round(newCapacity))}/mo headroom`,
        detail: `Capacity $${fmt(Math.round(availableForDebt))} − existing $${fmt(
          existingDebtService
        )} leaves a thin margin for new debt.`,
      };
      flags.push({
        id: "debt-yellow",
        severity: "yellow",
        label: "Debt-service headroom is thin",
        explanation: `Existing debt is $${fmt(
          existingDebtService
        )}/mo (${Math.round(
          (existingDebtService / tri.estimate) * 100
        )}% of revenue); after that only ~$${fmt(
          Math.round(newCapacity)
        )}/mo of capacity remains.`,
        followUp:
          "What does a comfortable monthly payment look like to you, given everything else you're already paying?",
      });
    } else {
      checks.debtBurden = {
        status: "green",
        headline: `Available capacity ≈ $${fmt(Math.round(newCapacity))}/mo after existing debt`,
        detail: `Estimated capacity ${Math.round(capacityFactor * 100)}% × revenue $${fmt(
          Math.round(tri.estimate)
        )} = $${fmt(Math.round(availableForDebt))} − existing $${fmt(existingDebtService)}.`,
      };
    }
  }

  // --- Check 2: Trajectory Coherence ---
  const tDir = trajectoryDir(d1);
  const hDir = headcountDir(headcountTrendRaw);
  const pClass = loanPurposeClass(purposeTags);

  if (tDir && hDir && pClass) {
    let mismatches = 0;
    const reasons: string[] = [];
    if (tDir === "up" && pClass === "distress") {
      mismatches += 1;
      reasons.push("trajectory up but loan purpose is distress");
    }
    if (tDir === "down" && pClass === "growth") {
      mismatches += 1;
      reasons.push("trajectory down but loan purpose is growth");
    }
    if (hDir === "down" && pClass === "growth") {
      mismatches += 1;
      reasons.push("headcount shrinking but purpose is growth");
    }
    if (tDir === "up" && d2 === "multiple") {
      mismatches += 2;
      reasons.push("trajectory up but multiple tough payroll months");
    }
    // Distress signals — coherent but concerning. The system should ask follow-ups even
    // when the story is internally consistent.
    if (pClass === "distress") {
      mismatches += 1;
      reasons.push("loan purpose is to cover distress");
    }
    if (d2 === "multiple") {
      mismatches += 1;
      reasons.push("multiple tough months in the past year");
    }
    if (hDir === "down" && pClass !== "growth") {
      mismatches += 1;
      reasons.push("headcount is shrinking");
    }
    if (mismatches === 0) {
      checks.trajectoryCoherence = {
        status: "green",
        headline: "Trajectory, headcount, and purpose are consistent",
        detail: `Trajectory ${tDir}, headcount ${hDir}, purpose ${pClass}.`,
      };
    } else if (mismatches <= 3) {
      checks.trajectoryCoherence = {
        status: "yellow",
        headline: mismatches === 1 ? "One trajectory issue" : "Multiple trajectory signals",
        detail: reasons.join("; "),
      };
      flags.push({
        id: "traj-yellow",
        severity: "yellow",
        label: "Trajectory and loan purpose suggest stress",
        explanation: reasons.join("; ") + ".",
        followUp:
          "Help me understand the story — is the business in growth mode, or are you mostly looking to smooth out a rough stretch?",
      });
    } else {
      checks.trajectoryCoherence = {
        status: "red",
        headline: "Trajectory contradicts the rest of the story",
        detail: reasons.join("; "),
      };
      flags.push({
        id: "traj-red",
        severity: "red",
        label: "Trajectory and purpose contradict each other",
        explanation: reasons.join("; ") + ".",
        followUp:
          "Several signals point in different directions — can you describe the last 6–12 months in your own words?",
      });
    }
  }

  // --- Additional ad-hoc flags ---
  if (c6 === "dipping") {
    flags.push({
      id: "c6-dipping",
      severity: "yellow",
      label: "Borrower is dipping into reserves to make ends meet",
      explanation:
        "After expenses, the business typically requires reserve or personal funds. This caps confidence regardless of other signals.",
      followUp:
        "When that happens, how do you usually bridge the gap — personal savings, a card, or something else?",
    });
  }
  if (d3 != null && d3 > 70) {
    flags.push({
      id: "concentration-red",
      severity: "red",
      label: "Severe customer concentration",
      explanation: `${Math.round(d3)}% of revenue comes from one customer. A single customer change would jeopardize the business.`,
      followUp:
        "What's your relationship like with that customer — long contract, repeat work, or month-to-month?",
    });
  } else if (d3 != null && d3 > 50) {
    flags.push({
      id: "concentration-yellow",
      severity: "yellow",
      label: "High customer concentration",
      explanation: `${Math.round(d3)}% of revenue comes from one customer.`,
      followUp:
        "Tell me about that customer — is the relationship locked in for a while, or month-to-month?",
    });
  }
  if (e3b === "maxed") {
    flags.push({
      id: "card-maxed",
      severity: "yellow",
      label: "Business credit card is described as maxed out",
      explanation: "Self-described credit-card stress is a soft warning, not an auto-decline.",
      followUp:
        "If we extended a working-capital line, would you use part of it to pay that balance down?",
    });
  }
  if (e4 === "yes") {
    flags.push({
      id: "prior-closure",
      severity: "yellow",
      label: "Prior business closure or financial difficulty",
      explanation: "Worth a brief conversation rather than an automatic decline.",
      followUp: "Tell me a bit about what happened — what would you do differently this time?",
    });
  }
  if (state.behavior.hadToCheckOnBasics >= 2) {
    flags.push({
      id: "had-to-check",
      severity: "yellow",
      label: "Borrower deferred on multiple basic financial questions",
      explanation: `"I'd have to check" was invoked on ${state.behavior.hadToCheckOnBasics} basic items (rent / headcount / monthly revenue).`,
      followUp:
        "It's totally fine to ballpark — when you have a minute, take your best guess on those and we can refine it.",
    });
  }

  // ---- Health factor & loan sizing ----
  const yellowCount = flags.filter((f) => f.severity === "yellow").length;
  const redCount = flags.filter((f) => f.severity === "red").length;
  let healthFactor = 1.0 - 0.1 * yellowCount - 0.2 * redCount;
  if (healthFactor < 0.6) healthFactor = 0.6;
  if (healthFactor > 1.0) healthFactor = 1.0;
  const tib = tibMult(yearsInBusiness);
  const recommendedLoanRaw =
    tri.estimate != null ? Math.round((tri.estimate * tib * healthFactor) / 1000) * 1000 : null;

  // ---- Confidence rollup ----
  let confidence: UnderwriterState["confidence"] = "listening";
  let rationale = "Listening — too few answers to make a call.";

  if (tri.estimate == null) {
    confidence = "listening";
    rationale = "Listening — waiting for revenue, unit-economics, and expense answers.";
  } else if (
    checks.debtBurden.status === "red" ||
    redCount >= 2 ||
    (c6 === "dipping" && tDir !== "up")
  ) {
    confidence = "decline";
    rationale =
      redCount >= 2
        ? "Multiple structural inconsistencies."
        : checks.debtBurden.status === "red"
        ? "No headroom for additional debt service."
        : "Reserves being depleted with no positive trajectory.";
  } else if (
    yellowCount >= 1 ||
    checks.revenueTriangulation.status === "yellow" ||
    checks.employeeRevenue.status === "yellow"
  ) {
    confidence = "mixed";
    rationale = `Mixed signals: ${flags
      .filter((f) => f.severity === "yellow")
      .slice(0, 2)
      .map((f) => f.label.toLowerCase())
      .join("; ") || "needs clarification"}.`;
  } else if (
    checks.revenueTriangulation.status === "green" &&
    checks.debtBurden.status !== "pending"
  ) {
    confidence = "high";
    rationale =
      "Revenue triangulation converges, debt service has headroom, trajectory consistent.";
  }

  const recommendedLoan = confidence === "decline" ? 0 : recommendedLoanRaw;

  // ---- Behavioral readout ----
  const visited = state.visitedQuestions.length || 1;
  const totalTime = Object.values(state.behavior.timePerQuestion).reduce(
    (a, b) => a + (b ?? 0),
    0
  );
  const avgSec = Math.round(totalTime / visited / 1000);
  const behavioralReadout: UnderwriterState["behavioralReadout"] = [
    {
      label: "Avg. time / question",
      value: `${avgSec}s`,
      status: avgSec > 45 ? "warn" : "ok",
    },
    {
      label: "Revisions made",
      value: `${state.behavior.revisionsCount}`,
      status: state.behavior.revisionsCount > 2 ? "warn" : "ok",
    },
    {
      label: '"I\'d have to check"',
      value: `${state.behavior.hadToCheckCount}`,
      status: state.behavior.hadToCheckOnBasics >= 1 ? "warn" : "ok",
    },
    {
      label: "Hesitation flags",
      value: `${state.behavior.hesitationFlags}`,
      status: state.behavior.hesitationFlags > 1 ? "warn" : "ok",
    },
  ];

  return {
    confidence,
    rationale,
    recommendedLoan,
    loanFormula:
      tri.estimate != null
        ? {
            revenue: Math.round(tri.estimate),
            tibMult: tib,
            healthFactor: Number(healthFactor.toFixed(2)),
          }
        : null,
    triangulation: {
      r1,
      r2,
      r3,
      estimate: tri.estimate != null ? Math.round(tri.estimate) : null,
      convergence: tri.convergence,
    },
    checks,
    flags,
    behavioralReadout,
    derived: state.derived,
  };
}

function pendingCheck(detail: string): CheckResult {
  return { status: "pending", headline: "Waiting on answers", detail };
}

function fmt(n: number): string {
  if (n == null || isNaN(n)) return "0";
  return Math.round(n).toLocaleString("en-US");
}
