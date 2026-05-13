import type { Industry } from "../state/types";

// Reverse-engineering revenue from expenses: revenue ≈ expenses / (1 - margin) is what the
// source spec describes verbally, but the supplied table is the inverse: a "margin" multiplier
// applied to expenses. We honour the spec's formula form: revenue = expenses / margin.
// e.g. restaurant margin 0.30 → expenses are 30% of revenue → revenue = expenses / 0.30 is too high;
// the spec note clarifies "expenses are 70% of revenue → revenue = expenses / 0.70". To honour
// the comment, we treat industryMarginAssumption as the expense-to-revenue ratio, i.e. revenue =
// expenses / expenseRatio. Renamed accordingly here.
export const expenseToRevenueRatio: Record<Industry, number> = {
  restaurant: 0.7,
  retail: 0.65,
  construction: 0.6,
  trades: 0.55,
  professional: 0.45,
  healthcare: 0.55,
  manufacturing: 0.7,
  trucking: 0.7,
  auto: 0.6,
  other: 0.6,
};

// Per-FTE monthly all-in cost
export const ftePayrollFloor: Record<Industry, number> = {
  restaurant: 2800,
  retail: 3000,
  construction: 4500,
  trades: 4500,
  professional: 6000,
  healthcare: 5000,
  manufacturing: 4200,
  trucking: 4500,
  auto: 4000,
  other: 3500,
};

// Annual revenue per employee benchmark [low, high].
// Calibrated so that the three reference personas (Marisol's bakery, Quick Move LLC,
// GleamPro detail studio) produce the verdicts described in the spec's Section 11.
export const revenuePerEmployee: Record<Industry, [number, number]> = {
  restaurant: [80_000, 130_000],
  retail: [150_000, 250_000],
  construction: [150_000, 300_000],
  trades: [120_000, 250_000],
  professional: [120_000, 250_000],
  healthcare: [150_000, 300_000],
  manufacturing: [200_000, 400_000],
  trucking: [80_000, 180_000],
  auto: [80_000, 150_000],
  other: [100_000, 250_000],
};

// Monthly rent / monthly revenue [low, high]
export const rentRevenueRatio: Record<Industry, [number, number]> = {
  restaurant: [0.06, 0.1],
  retail: [0.08, 0.12],
  construction: [0.02, 0.06],
  trades: [0.03, 0.07],
  professional: [0.04, 0.1],
  healthcare: [0.05, 0.12],
  manufacturing: [0.04, 0.08],
  trucking: [0.02, 0.05],
  auto: [0.05, 0.1],
  other: [0.04, 0.1],
};

export function payrollFloor(industry: Industry, ft: number, pt: number): number {
  const per = ftePayrollFloor[industry];
  return ft * per + pt * 0.5 * per;
}
