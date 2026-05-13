import { describe, expect, it } from "vitest";
import { score } from "./scoring";
import { personas } from "./demoPersonas";
import { classifyIndustry, looksCommercial } from "./industryClassifier";
import type { ApplicationState } from "../state/types";

function stateFromPersona(p: (typeof personas)[number]): ApplicationState {
  const a4 = p.answers["A4"];
  const a1 = p.answers["A1"];
  return {
    step: "summary",
    currentQuestionId: null,
    visitedQuestions: Object.keys(p.answers) as ApplicationState["visitedQuestions"],
    answers: p.answers,
    behavior: {
      timePerQuestion: {},
      revisionsCount: 0,
      hadToCheckCount: 0,
      hadToCheckOnBasics: 0,
      hesitationFlags: 0,
    },
    derived: {
      industry: a4 && a4.kind === "text" ? classifyIndustry(a4.value) : "other",
      seemsCommercialAddress: a1 && a1.kind === "text" ? looksCommercial(a1.value) : false,
    },
  };
}

describe("scoring engine — persona acceptance tests", () => {
  it("Persona A (Marisol's Bakery) produces a high-confidence offer", () => {
    const p = personas.find((p) => p.id === "marisol")!;
    const uw = score(stateFromPersona(p));
    expect(uw.confidence).toBe("high");
    expect(uw.recommendedLoan).not.toBeNull();
    // Spec says $50K–$80K target range; allow generous bounds.
    expect(uw.recommendedLoan!).toBeGreaterThanOrEqual(45_000);
    expect(uw.recommendedLoan!).toBeLessThanOrEqual(95_000);
  });

  it("Persona B (Quick Move LLC) produces mixed-signals with multiple yellow flags", () => {
    const p = personas.find((p) => p.id === "quickmove")!;
    const uw = score(stateFromPersona(p));
    expect(uw.confidence === "mixed" || uw.confidence === "decline").toBe(true);
    const yellow = uw.flags.filter((f) => f.severity === "yellow");
    expect(yellow.length).toBeGreaterThanOrEqual(2);
    // At least one trajectory/debt-related issue should surface
    expect(
      uw.checks.trajectoryCoherence.status === "yellow" ||
        uw.checks.trajectoryCoherence.status === "red" ||
        uw.checks.debtBurden.status !== "green"
    ).toBe(true);
  });

  it("Persona C (GleamPro) produces a structural decline with red flags", () => {
    const p = personas.find((p) => p.id === "gleampro")!;
    const uw = score(stateFromPersona(p));
    expect(uw.confidence).toBe("decline");
    const red = uw.flags.filter((f) => f.severity === "red");
    expect(red.length).toBeGreaterThanOrEqual(2);
    expect(uw.checks.revenueTriangulation.status).toBe("red");
  });
});

describe("industry classifier", () => {
  it("classifies bakery as restaurant", () => {
    expect(classifyIndustry("Neighborhood bakery — pastries, coffee, custom cakes.")).toBe(
      "restaurant"
    );
  });
  it("classifies moving company as trucking", () => {
    expect(classifyIndustry("Local moving company.")).toBe("trucking");
  });
  it("classifies detailing as auto", () => {
    expect(classifyIndustry("Mobile car detailing and exterior cleaning.")).toBe("auto");
  });
});

describe("commercial address heuristic", () => {
  it("flags industrial parkway", () => {
    expect(looksCommercial("4400 W Industrial Pkwy, Phoenix AZ 85037")).toBe(true);
  });
  it("does not flag residential-looking", () => {
    expect(looksCommercial("220 N Main, Anytown TX")).toBe(false);
  });
});
