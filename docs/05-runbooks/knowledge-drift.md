# Knowledge drift: the app no longer matches the map

> **Status:** `Working`. Public and signed-in states are recorded.
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart TD
  D["Drift reported"] --> Q{"Was the change intended?"}
  Q -- "no or unknown" --> B["Report a suspected bug. Keep the old evidence"]
  Q -- "yes" --> R["Explore again, review the diff, update the tree"]
  R --> K["Check knowledge, diagrams, locators"]
```

**In short:** **drift** means the live application differs from the recorded evidence. Re-recording without reading the difference hides bugs.

## Purpose

Keep the map true.

## Prerequisites

- Someone who knows whether the change was planned.

## Steps

1. Compare.

   ```bash
   npm run knowledge:drift
   ```

   **Expected** when in step: `No drift: 31 state(s) match the committed evidence.` (fewer states if some were skipped) Otherwise `Drift in N file(s):` with one line per file.

2. Ask whether the change was intended. If not, stop and report it.
3. Record again.

   ```bash
   npm run explore
   ```

4. Read what changed in the evidence.

   ```bash
   git diff knowledge/
   ```

   **Expected:** only the changes you expect (not run while writing). No password value may appear.

5. Update `app-tree.yaml` and `ontology.yaml`, then check them.

   ```bash
   npm run knowledge:check
   ```

   **Expected:** `Knowledge check passed.`

6. Redraw the generated diagrams; CI fails when they are out of date.

   ```bash
   npm run diagrams
   ```

7. Check the locators, see [broken locator](locator-broken-healing.md).

   ```bash
   npm run heal
   ```

## Check

```bash
npm run knowledge:drift
```

**Expected:** `No drift: ...`

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `no committed evidence` | A new state in the plan | Run `npm run explore` and commit the files |
| `skipped <state>: failed: ...` | A step in the plan no longer works | Fix `explore.plan.yaml` |
| `skipped <state>: no saved session` | Signed-in state | [Session runbook](expired-or-missing-session.md) |

## Done when

- No drift, and the change to the evidence was reviewed by a person.

**Related:** [stage: explore and map](../03-stages/01-explore-and-map.md), [porting: explore and map](../07-porting/04-explore-and-map.md).
