# Lendio Conversational Underwriter — Prototype v0

A split-screen prototype that demos a doc-less, no-integration small-business loan application. The borrower fills out a 22-question conversational interview on the left; an underwriter "live view" on the right reacts to each answer in real time — triangulating revenue from three angles, running five consistency checks, surfacing flags, and converging on Offer / Clarification / Decline.

This is built to demo the *idea* of an investigative-interview underwriting model. It does not ship. Everything is client-side and ephemeral.

## Run it

```bash
cd prototype
npm install
npm run dev
```

Then open the URL printed by Vite (typically `http://localhost:5173`). Use a desktop browser at **1280px or wider** — the split-screen layout is gated below that.

## Demo personas

To skip typing through 22 questions, append `?demo` to the URL:

```
http://localhost:5173/?demo
```

A "Load persona…" dropdown appears in the header with three pre-built scenarios:

| Persona | Outcome | What it demonstrates |
|---|---|---|
| Marisol's Bakery | **High Confidence → Offer** ($45–95K range) | All three revenue angles converge, debt has headroom, trajectory consistent. |
| Quick Move LLC | **Mixed Signals → Clarification** | Trajectory contradictions (shrinking headcount + distress-coded purpose) and tight debt service. |
| GleamPro Detail Studio | **Structural Decline** | $180K/mo claimed revenue vs. $6K/mo implied by unit-economics vs. <$1K/mo expense floor. Multiple reds. |

After picking a persona, the application jumps to the first question with all answers prefilled — but you can still page through them, watching the underwriter pane react.

## Run the tests

```bash
npm test
```

Vitest exercises the three personas against the scoring engine and verifies they land in the expected verdicts.

## What's inside

```
prototype/
├─ src/
│  ├─ state/                  # types + React reducer
│  ├─ lib/
│  │  ├─ scoring.ts           # pure scoring engine — call site for every answer
│  │  ├─ benchmarks.ts        # industry constants (rev/FTE, rent/rev ratio, etc.)
│  │  ├─ industryClassifier.ts
│  │  └─ demoPersonas.ts
│  ├─ data/
│  │  ├─ questions.ts         # all 22 topics as data, with branching
│  │  └─ followUps.ts
│  └─ components/
│     ├─ Header.tsx
│     ├─ borrower/            # left 2/3 — mobile-styled flow
│     └─ underwriter/         # right 1/3 — the live readout
```

## Spec

See `../prototype_spec.md` for the full design brief and acceptance criteria.
