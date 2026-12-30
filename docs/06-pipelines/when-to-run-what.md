# When to run what: know which tests run at each moment

> **Status:** `Planned` for the schedule below. The parts listed under "What exists today" are `Working`; only one CI workflow exists, see [CI today](ci-today.md).
> **Audience:** Everyone

```mermaid
flowchart LR
  A["Before push"] --> B["App pull request"] --> C["Deploy to test environment"] --> D["Release candidate"] --> E["After production deploy"]
  N["Nightly"] -. "opens issues, does not block" .-> C
  A -.- A1["Types and lint (blocks)"]
  B -.- B1["Smoke and critical flows (blocks after trial)"]
  C -.- C1["Full regression (blocks promotion)"]
  D -.- D1["Full regression and QE sign-off (blocks)"]
  E -.- E1["Read-only smoke (alerts)"]
```

**In short:** small and fast checks run early and often. Large checks run later. Ordinary test runs use no AI.

## Terms

- **Smoke:** a few tests that show the application basically works.
- **Regression:** the full set of tests, to show old behaviour still works.
- **Drift:** the live application no longer matches our recorded application tree.
- **Blocks:** the next step cannot happen until the run passes.

## The moments

| Moment | What runs | Blocks? |
|---|---|---|
| Before push | Types, lint | Yes |
| Application pull request | Smoke plus critical flows; target under 10 minutes | Yes, after a trial period |
| Deploy to test environment | Full regression, split across machines | Blocks promotion |
| Nightly | Three browsers, drift, fault and stability checks, healing proposals | No, opens issues |
| Release candidate | Full regression plus the QE's exploratory session and sign-off | Yes |
| After production deploy | Read-only smoke | Alerts |

"Blocks" means the target state. Every new blocking check starts as report-only, see [rollout](rollout.md).

## What exists today

- `npm run check` runs types, lint, the shell border check and the knowledge check. You run it by hand. Nothing runs it automatically before a push (Planned).
- CI runs three jobs on pushes to `main`, on pull requests and on manual start: static checks, tests, and quality gates.
- One group of tests has the `@smoke` tag.
- The CI quality gates job runs `npm run gates` (all eight gates, including Stability and Protected assertions), then drift, the healer proof and the handbook check.
- The configuration adds Firefox and WebKit when `ALL_BROWSERS=1`. No scheduled run uses it yet.
- Nightly or scheduled runs, splitting across machines, and production smoke are Planned.

## Rules

- Ordinary test runs use no AI. AI is used only to write and to repair tests.
- Running only the changed tests is a quick first signal. The full suite still runs.
