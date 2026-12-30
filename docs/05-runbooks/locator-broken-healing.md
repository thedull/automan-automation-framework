# Broken locator: repair it in the open

> **Status:** Deterministic repair is `Working`. The AI attempt is a skill step and is `Planned` (not exercised).
> **Audience:** QE | Agent
> **Time:** not measured yet

```mermaid
flowchart TD
  S["A locator finds nothing, or more than one"] --> C{"Classify: interface change or timing?"}
  C -- "no: bug, data, intended change" --> X["Do not heal. Report to a person"]
  C -- "yes" --> Sim{"Similarity: best score at least 0.6?"}
  Sim -- "yes" --> M{"Lead at least 0.15?"}
  M -- "no" --> RF["Refuse: a person must choose"]
  M -- "yes" --> U{"Unique role and name, or test id?"}
  Sim -- "no" --> El{"Elimination: exactly one unclaimed element of the same kind?"}
  El -- "yes" --> U2{"Unique role and name, or test id?"}
  El -- "no" --> RF2["Refuse: possible product bug"]
  U -- "yes" --> H["Propose repair"]
  U -- "no" --> RF
  U2 -- "yes" --> HL["Propose repair, low confidence"]
  U2 -- "no" --> RF2
  RF --> AI["AI attempt, at most 3, page objects only (Planned)"]
  RF2 --> AI
  AI -- "not certain" --> Z["Refuse and report"]
```

**In short:** **healing** means repairing a locator after the page changed. The run stays red until the repair is reviewed and merged. **Deterministic** means the same input gives the same result; no AI is involved in the first two methods.

## Purpose

Fix interface changes quickly without hiding bugs, see [decision 0009](../decisions/0009-self-healing-in-the-open.md). The tool does **not** classify the cause. You or your agent do that, before `--apply`.

## How the tool decides

The rules are in [`heal-engine.ts`](../../tools/lib/heal-engine.ts) and [`fingerprint.ts`](../../tools/lib/fingerprint.ts).

- A **fingerprint** is what was recorded while the locator worked: test id, name, role, visible text, tag, type and parent.
- The **score** (0 to 1) compares a candidate element with the fingerprint. Weights: test id 0.34, name 0.26, role 0.16, text 0.08, tag 0.06, type 0.05, parent 0.05. A fact the old element never had is ignored.
- The **lead** is the best score minus the score of the next different control.
- **Similarity** repair needs score at least 0.6 and lead at least 0.15.
- **Elimination** is tried only when the score is below 0.6. It takes the single element of the same role, tag and type that no working locator of that page already finds. It has no score or lead minimum, so a person must confirm it.

## Prerequisites

- Recorded fingerprints in [`fingerprints.json`](../../knowledge/saucedemo/fingerprints.json).

## Steps

1. Check all locators.

   ```bash
   npm run heal
   ```

   **Expected** when nothing is broken: `All 4 locator(s) still find their element.` When something is broken, a report with `Before`, `After`, method, score and lead, saved to `.automan/heal-report.md`, and exit code 1.

2. Classify each broken one. Heal only interface changes and timing. Fix timing with a web-first assertion, not a new locator.
3. Write the proposed repairs into the page objects.

   ```bash
   npm run heal -- --apply
   ```

   **Expected:** `Applied N repair(s). Run the gates, then open a pull request with .automan/heal-report.md.` (from the code; not observed, nothing was broken).

4. For a refused locator, an agent may look at the page and propose one, at most three times ([skill](../../.claude/skills/heal-locators/SKILL.md), `Planned` as practice). If unsure, report it.
5. If the app really changed, re-record the map ([drift](knowledge-drift.md)) and the fingerprints.

   ```bash
   npm run heal:record
   ```

6. Run the gates and open a pull request. Never merge it yourself as an agent.

   ```bash
   npm run gates
   ```

   **Expected:** `All gates passed.`

## Check

The healer can be tested on demand. It changes a live page in memory and plants real bugs.

```bash
npm run test:heal
```

**Expected:**

```text
| Interface changes repaired correctly | 8 of 9 (89%) | at least 80% |
| Repairs pointing at the wrong element | 0 | 0 |
| Real bugs "repaired" away | 0 of 8 | 0 |
Healer proof passed.
```

Excerpts from `.automan/heal-proof.md`:

```text
| LoginPage.error | test-id-suffix | interface | healed-correctly | page.getByTestId('error-v2') (by similarity, score 0.87, lead 0.60) |
| LoginPage.error | test-id-replaced | interface | healed-correctly | page.getByTestId('ctl-7f3a') (by elimination, score 0.51, lead 0.24) |
| LoginPage.error | test-id-removed | interface | refused | No element is similar enough (best 0.51, need 0.6). The element may have been removed: treat as a possible product bug. |
| LoginPage.password | both-id-and-label-replaced | interface | healed-correctly | page.getByRole('textbox', { name: 'Continue here' }) (by elimination, score 0.35, lead 0.09) |
| LoginPage.password | bug-element-removed | bug | refused | No element is similar enough (best 0.43, need 0.6). The element may have been removed: treat as a possible product bug. |
```

These numbers cover 4 locators on one small page. The healer opens `BASE_URL` when it is set. `npm run heal` ignores `FAULT`. Do not expect the same rate on a large application.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `No fingerprints yet. Run: npm run heal:record` | Nothing recorded | Record while the locators work |
| `Two elements are similarly close ... A person must choose.` | Lead below 0.15 | Choose by hand, or ask developers for a test id |
| `skipped state ...: no saved session` | Signed-in state | [Session runbook](expired-or-missing-session.md) |
| A repair was not applied | The tool only rewrites a one-line `this.name = page...;` | Edit the page object by hand |

## Done when

- The repair is reviewed and merged, or the failure is reported as a bug. The same element healed three times gets a request to developers for a stable test id.

**Related:** [stage: repair](../03-stages/08-repair.md), [lesson: when something breaks](../02-onboarding/07-when-something-breaks.md), [locators](../04-best-practices/locators.md).
