# Explore and map: record what the application shows

> **Status:** `Working`. The practice app has 22 recorded states, on signed-out and signed-in pages.
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart LR
  A["Agent looks at the app"] --> P["explore.plan.yaml: how to reach each state"]
  P --> X["npm run explore"]
  X --> E["evidence: accessibility snapshots"]
  E --> T["app-tree.yaml and ontology.yaml"]
  T --> K["npm run knowledge:check"]
```

**In short:** an agent finds the pages once and writes down how to reach them. A tool then repeats the visit the same way every time. Every entry in the map points at recorded evidence.

## Purpose

Tests must be written from what the application really shows, not from guesses. A **state** is one way a page can look, for example the sign-in page with an error. The **accessibility tree** is the page as a screen reader sees it: roles and names. The **application tree** lists pages and elements. The **ontology** lists business concepts and rules.

## Prerequisites

- A working setup, see [first green test](../01-setup/04-first-green-test.md).
- For signed-in states: a [credentials file](../01-setup/03-credentials.md) and a saved session.

## Steps

1. Add each new state to [`explore.plan.yaml`](../../knowledge/saucedemo/explore.plan.yaml): an id, the state it starts `from`, and the steps to reach it.

2. Record the evidence. This rewrites files under `knowledge/`.

   ```bash
   npm run explore
   ```

   **Expected:** `Recorded 22 of 22 state(s) into knowledge/saucedemo/evidence` (the message comes from the code; not run while writing). A state that needs a missing session is listed as `skipped`.

   The explorer waits for the page to **settle** before it records: two reads of the address and the accessibility tree must agree. A page that changes in the browser fires no load event, and 3 of the 22 states were first captured halfway through a change. A saved session older than the profile's `sessionMaxAgeMinutes` is renewed first.

3. Update [`app-tree.yaml`](../../knowledge/saucedemo/app-tree.yaml) and [`ontology.yaml`](../../knowledge/saucedemo/ontology.yaml). Mark a rule `assumed` if you did not see it.

4. Check that the map is backed by evidence.

   ```bash
   npm run knowledge:check
   ```

   **Expected:** `Knowledge check for "saucedemo": 22 recorded state(s), test id coverage 100% (553/553).` then `Knowledge check passed.`

5. Redraw the diagrams from the data. They are in [docs/generated](../generated/saucedemo/app-tree.md).

   ```bash
   npm run diagrams
   ```

   **Expected:** the files under `docs/generated/` match the data (not run while writing).

## Check

```bash
npm run knowledge:drift
```

**Expected:** `No drift: 22 state(s) match the committed evidence.`

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `skipped <state>: no saved session for user "..."` | The state needs sign-in | See [session runbook](../05-runbooks/expired-or-missing-session.md) |
| `... not in the accessibility snapshot of "..."` | The tree names something the app does not show | Correct the tree |
| `Drift in N file(s):` | The app changed | See [knowledge drift](../05-runbooks/knowledge-drift.md) |

## Done when

- Every state the story touches is in the plan and the tree, and both checks above pass.

**Related:** [runbook: knowledge drift](../05-runbooks/knowledge-drift.md), [porting: explore and map](../07-porting/04-explore-and-map.md).
