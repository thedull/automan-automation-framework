# Run your first green test and read the report

> **Status:** `Working` for the public tests. The sign-in part was not run with credentials while writing.
> **Audience:** Everyone
> **Time:** about 10 minutes

```mermaid
flowchart LR
  C["npm run check"] --> P["Public tests"] --> R["HTML report"] --> S["Sign-in tests (needs credentials)"]
```

**In short:** "green" means passed. Start with the tests that need no sign-in, look at the report, then add sign-in.

## Purpose

Prove that your machine works.

## Prerequisites

- [Clone and install](02-clone-and-install.md) is done.
- For step 4 only: [Credentials](03-credentials.md).
- An internet connection. The tests open the public demo shop.

## Steps

1. Run the static checks.

   ```bash
   npm run check
   ```

   **Expected:** ends with `Knowledge check passed.` Lines starting `strict mode:` are warnings only.

2. Run the public tests.

   ```bash
   npm run test:public
   ```

   **Expected** (times differ, and the order of lines can differ):

   ```text
   Running 6 tests using 6 workers

     ✓  6 [public] › tests/saucedemo/login.public.spec.ts:11:3 › US-001 Sign in to the shop, signed out › the sign-in form is offered @smoke @US-001-AC1 (352ms)
     ...

     6 passed (880ms)
   ```

3. Open the report. Press `Ctrl+C` in the terminal when you finish.

   ```bash
   npm run report
   ```

   **Expected:** the browser opens, and the terminal says `Serving HTML report at http://localhost:9323. Press Ctrl+C to quit.` Click a test to see its steps.

4. Run everything, including sign-in.

   ```bash
   npm test
   ```

   **Expected:** 12 tests: 5 sign-ins (project `setup`), 6 public tests and 1 test that starts signed in (project `chromium`), ending in `12 passed`. (This count comes from `npx playwright test --list`; the signed-in run was not executed while writing.)

## Check

Step 2 ends in `6 passed`. After step 4, files exist in `playwright/.auth/`.

```bash
ls playwright/.auth
```

**Expected:** five `.json` files, one per user type that signs in. These are secret; do not share them.

## If it fails

See [Troubleshooting](05-troubleshooting.md).

| Symptom | Cause | Fix |
|---|---|---|
| `Executable doesn't exist` | The browser is not downloaded | `npx playwright install chromium` |
| `Missing environment variable(s) ...` | No credentials | [Credentials](03-credentials.md), or run only `npm run test:public` |

## Done when

- `npm run test:public` shows `6 passed` and you opened the report.
- With credentials, `npm test` shows `12 passed`.
- Next: [the learning path](../02-onboarding/README.md).
