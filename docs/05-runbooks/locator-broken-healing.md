# Broken locator: repair it in the open

> **Status:** Deterministic repair is `Working`. The AI attempt is a skill step and is `Planned` (not exercised).
> **Audience:** QE | Agent
> **Time:** not measured yet

```mermaid
flowchart TD
  S["A locator finds nothing, or more than one"] --> C{"Classify: interface change or timing?"}
  C -- "no: bug, data, intended change" --> X["Do not heal. Report to a person"]
  C -- "yes" --> B["Set aside elements that were already there when the locator worked"]
  B --> Sim{"Similarity: best score at least 0.6?"}
  Sim -- "yes" --> M{"Lead at least 0.15?"}
  M -- "no" --> RF["Refuse: a person must choose"]
  M -- "yes" --> U{"Unique role and name, or test id?"}
  Sim -- "no" --> Ct{"Content: a new element with the same text, tag, role and parent?"}
  Ct -- "yes" --> U
  Ct -- "no" --> El{"Elimination: exactly one new control of the same kind, same parent?"}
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

**In short:** **healing** means repairing a locator after the page changed. The run stays red until the repair is reviewed and merged. **Deterministic** means the same input gives the same result; no AI is involved in similarity, content or elimination.

## Purpose

Fix interface changes quickly without hiding bugs, see [decision 0009](../decisions/0009-self-healing-in-the-open.md). The tool does **not** classify the cause. You or your agent do that, before `--apply`.

## How the tool decides

The rules are in [`heal-engine.ts`](../../tools/lib/heal-engine.ts) and [`fingerprint.ts`](../../tools/lib/fingerprint.ts).

- A **fingerprint** is what was recorded while the locator worked: test id, name, role, visible text, tag, type and parent.
- A **baseline** is recorded per page state at the same time: the identity (test id, or else role and name) of every visible element. An element that was already on the page when the locator worked is **never** a repair candidate, however similar it looks. It is a different element. Elements that other working locators find are left out too.
- The **score** (0 to 1) compares a candidate element with the fingerprint. Weights: test id 0.34, name 0.26, role 0.16, text 0.08, tag 0.06, type 0.05, parent 0.05. A fact the old element never had is ignored.
- The **lead** is the best score minus the score of the next different control.
- **Similarity** repair needs score at least 0.6 and lead at least 0.15.
- **Content** is tried when the score is below 0.6: a new element with exactly the same text, tag, role and parent. Only its identity changed.
- **Elimination** comes last. It applies only to controls with a real role (not to plain text, headings, images or alerts), and needs exactly one new element of the same role, tag, type and parent. It has no score or lead minimum, so a person must confirm it.

## Prerequisites

- Recorded fingerprints and baselines in [`fingerprints.json`](../../knowledge/saucedemo/fingerprints.json) (30 locators for the practice app today).
- For signed-in pages, a saved session. Without one those states are skipped, and `npm run heal` still says every locator was found. Read the `skipped state` lines.

## Steps

1. Check all locators.

   ```bash
   npm run heal
   ```

   **Expected** when nothing is broken: `All 30 locator(s) still find their element.` with no `skipped state` line above it. When something is broken, a report with `Before`, `After`, method, score and lead, saved to `.automan/heal-report.md`, and exit code 1.

2. Classify each broken one. Heal only interface changes and timing. Fix timing with a web-first assertion, not a new locator.
3. Write the proposed repairs into the page objects. Check the proposed name: a name can contain data, such as `Cart, 1 items`.

   ```bash
   npm run heal -- --apply
   ```

   **Expected:** `Applied N repair(s). Run the gates, then open a pull request with .automan/heal-report.md.` (from the code; not observed, nothing was broken). The tool rewrites only `this.name = page...;` lines in the file listed for the page object. Locators scoped to a component root, and lines in a shared base class, are reported but must be edited by hand.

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

**Expected** (with a saved session):

```text
| Interface changes repaired correctly | 55 of 66 (83%) | at least 80% |
| Interface changes refused because nothing is left to locate the element by | 15 | reported, not counted above |
| Repairs pointing at the wrong element | 0 | 0 |
| Real bugs "repaired" away | 0 of 60 | 0 |
Healer proof passed.
```

The second line counts changes after which the element has no test id and no role with a name. No locator this framework accepts can find it, so refusing is right: ask the developers for a test id. Without a saved session only the sign-in page is tried, and the numbers are much smaller.

Excerpts from `.automan/heal-proof.md`:

```text
| LoginPage.error | test-id-suffix | interface | healed-correctly | page.getByTestId('error-v2') (by similarity, score 0.87, lead 0.79) |
| LoginPage.error | test-id-replaced | interface | healed-correctly | page.getByTestId('ctl-7f3a') (by content, score 0.51, lead 0.43) |
| LoginPage.error | test-id-removed | interface | refused-nothing-to-locate-by | The element is still there but has no test id and no role and name. Ask the developers for a test id. |
| LoginPage.password | both-id-and-label-replaced | interface | healed-correctly | page.getByRole('textbox', { name: 'Continue here' }) (by elimination, score 0.35, lead 0.35) |
| CartPage.title | both-id-and-label-replaced | interface | refused | No element is similar enough (best 0.48, need 0.6). The element may have been removed: treat as a possible product bug. |
```

The proof covers 30 locators on the pages of one small practice shop. The healer opens `BASE_URL` when it is set. `npm run heal` ignores `FAULT`. Do not expect the same rate on a large application. An earlier proof on 4 locators looked good and did not hold ([lesson](../lessons/README.md)).

**Limits.** Locators built by a method (one per product) and locators that match several elements have no fingerprint, so they are not checked ([known issues](../lessons/known-issues.md)).

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `No fingerprints yet. Run: npm run heal:record` | Nothing recorded | Record while the locators work |
| `Two elements are similarly close ... A person must choose.` | Lead below 0.15 | Choose by hand, or ask developers for a test id |
| `skipped state ...: no saved session` | Signed-in state | [Session runbook](expired-or-missing-session.md) |
| `No baseline recorded for state "..."` | Fingerprints are older than the healer | `npm run heal:record` while the locators work |
| A repair was not applied | The tool only rewrites a one-line `this.name = page...;` | Edit the page object by hand |

## Done when

- The repair is reviewed and merged, or the failure is reported as a bug. The same element healed three times gets a request to developers for a stable test id.

**Related:** [stage: repair](../03-stages/08-repair.md), [lesson: when something breaks](../02-onboarding/07-when-something-breaks.md), [locators](../04-best-practices/locators.md).
