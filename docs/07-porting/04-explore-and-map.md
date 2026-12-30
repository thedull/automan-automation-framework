# Record the application and write its map

> **Status:** `Working`. The steps here were run on one public page of a new pack; signed-in states were run on the practice app (31 states).
> **Audience:** QE and Agent
> **Time:** about 1 to 3 hours (estimate, not measured)

```mermaid
stateDiagram-v2
  [*] --> Plan: "edit explore.plan.yaml"
  Plan --> Evidence: "npm run explore"
  Evidence --> Map: "write app tree and ontology"
  Map --> Checked: "npm run knowledge:check"
  Checked --> Drift: "npm run knowledge:drift"
  Drift --> Plan: "application changed"
  Drift --> [*]: "no drift"
```

**In short:** you list how to reach each screen. The explorer records what is there. You describe it, and every description must cite a record.

## Purpose

The map stops agents and people from inventing behavior, and shows when the application changes.

## Prerequisites

- The app pack exists, and `APP` is set ([Create the app pack](02-create-the-app-pack.md)).
- For signed-in states, a saved session ([Sign-in](03-sign-in.md)).
- The data boundary allows it ([Before you start](01-before-you-start.md)).

## Steps

1. Add one state to `knowledge/scratch-shop/explore.plan.yaml` for each screen or message. A state has an `id`, a `description`, and either `path` or `from` plus `steps` (`click`, `fill`, `select`, `goto`, `press`). `auth` is `none` or a user key. Never put a real credential in a `fill` value. (The generated file has one state, `home`.)

2. Record the states. Run it twice. The second run must not change any file.

   ```bash
   npm run explore
   ```

   **Expected:** `Recorded 1 of 1 state(s) into knowledge/scratch-shop/evidence`

   The explorer waits until the page stops changing before it records. A page that never settles fails with `Page did not settle within 10000 ms`.

3. Read the files in `knowledge/scratch-shop/evidence/`: the accessibility snapshot (`.aria.yml`) and the elements with test ids (`.elements.json`). Check that they hold no secret or personal data.

4. Replace the placeholders in `app-tree.yaml` and `ontology.yaml`. An `observed` entry cites evidence. An `assumed` entry gives a `reason`.

5. Check the files.

   ```bash
   npm run knowledge:check
   ```

   **Expected:**

   ```text
   Knowledge check for "scratch-shop": 1 recorded state(s), test id coverage 100% (0/0).
   Knowledge check passed.
   ```

   `0/0` means the page has no test ids at all.

6. Record the locator fingerprints used for healing.

   ```bash
   npm run heal:record
   ```

   **Expected** for the new pack, which has no locators yet: `Recorded 0 locator fingerprint(s) into knowledge/scratch-shop/fingerprints.json`

7. Generate the diagrams from the map.

   ```bash
   npm run diagrams
   ```

   **Expected:** files in `docs/generated/scratch-shop/`. (Not run while writing.)

## Check

Compare the live application with the records.

```bash
npm run knowledge:drift
```

**Expected:** `No drift: 1 state(s) match the committed evidence.`

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `error: home: evidence "home" is not a recorded state` | Not explored yet | Run `npm run explore` |
| `Drift in 1 file(s):` then `home.aria.yml: differs from the live app` | The application changed, or the page has changing content | If intended, explore again, review the change, update the map |
| `skipped NAME: no saved session for user "standard" (run the tests once to sign in)` | No session | Do [Sign-in](03-sign-in.md) |
| `skipped NAME: failed: ...` | A step did not find its target | Fix the step in the plan |

The explorer opens the profile's `baseURL`, or `BASE_URL` when that variable is set. Its host must be in `allowedHosts`.

## Done when

- A second `npm run explore` changes nothing.
- `npm run discover` reports no new state and no unrecorded result. Read the safety note in [explore and map](../03-stages/01-explore-and-map.md) before the first run on a real application.
- `npm run knowledge:check` passes and no `PLACEHOLDER` text is left.
