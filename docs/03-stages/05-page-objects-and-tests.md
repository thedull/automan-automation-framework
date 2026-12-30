# Write page objects and tests: turn the plan into code

> **Status:** `Working` for the rules and the checks. `Planned` for generation by the `automate` skill: the existing page objects and tests were not produced by a pipeline run.
> **Audience:** Agent | Developer
> **Time:** not measured yet

```mermaid
flowchart LR
  P["Plan"] --> PO["Page object: locators and actions"]
  PO --> R["Register in pages/index.ts and fixtures"]
  R --> T["Tests: assertions and tags"]
  T --> C["npm run check"]
  C --> FP["npm run heal:record"]
```

**In short:** a **page object** describes one page: how to find things (**locators**) and what a user can do. Tests hold the **assertions** (checks that can fail).

## Purpose

One place to repair when the interface changes, and checks that stay visible, see [decision 0006](../decisions/0006-locators-and-assertions.md).

## Prerequisites

- A [plan](04-plan.md).
- Read [page objects](../04-best-practices/page-objects.md) and [fixtures](../04-best-practices/fixtures.md).

## Steps

1. Add or extend the page object, as in [`login.page.ts`](../../src/apps/saucedemo/pages/login.page.ts). Use `fillSecret` for secret fields. For a part that repeats, write a component, as in [`product-row.component.ts`](../../src/apps/saucedemo/components/product-row.component.ts).
2. Register it in [`pages/index.ts`](../../src/apps/saucedemo/pages/index.ts) with the states where its elements exist, and expose it in the [fixtures](../../src/apps/saucedemo/fixtures/index.ts).
3. Write tests, as in [`login.public.spec.ts`](../../tests/saucedemo/login.public.spec.ts): import from the app fixtures, tag each test `@US-NNN-ACn`, mirror Given, When, Then with `test.step`.
4. Run the static checks.

   ```bash
   npm run check
   ```

   **Expected:** the last line is `Knowledge check passed.`

5. Record a fingerprint (a saved description) of every locator while it works. Without it the healer cannot check or repair that locator.

   ```bash
   npm run heal:record
   ```

   **Expected:** `Recorded 30 locator fingerprint(s) into knowledge/saucedemo/fingerprints.json` today (message from the code; not run while writing).

## Check

```bash
npm run test:public
```

**Expected:** `6 passed`. With credentials, `npm test` shows `34 passed`.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `No locators in tests...` | A locator is written in a test | Move it to the page object |
| `note: X.y was not found in any of its states` | The registry entry lists the wrong states | Fix `states` in `pages/index.ts` |

## Done when

- Checks and tests pass, and every new locator has a fingerprint.

**Related:** [lesson: read a test](../02-onboarding/02-read-a-test.md), [lesson: read a page object](../02-onboarding/03-read-a-page-object.md), [lesson: change a page object](../02-onboarding/10-change-a-page-object-yourself.md), [page objects](../04-best-practices/page-objects.md), [locators](../04-best-practices/locators.md), [assertions and waiting](../04-best-practices/assertions-and-waiting.md).
