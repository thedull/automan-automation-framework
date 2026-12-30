# CI today: understand what the current workflow does

> **Status:** `Working` (describes [`ci.yml`](../../.github/workflows/ci.yml) as written; this page does not report run results)
> **Audience:** Developer | Agent | QE

```mermaid
flowchart TD
  T["Push to main, pull request, or manual start"] --> C["Job: Static checks"]
  T --> E["Job: End-to-end tests"]
  C --> C1["npm ci, then npm run check"]
  E --> P["Tests that need no sign-in"]
  P --> Q{"Password secret set?"}
  Q -- "yes" --> S["chromium project (runs sign-in setup first)"]
  Q -- "no" --> W["Warning: signed-in tests did not run"]
  S --> R["Merge and upload report"]
  W --> R
```

**In short:** two jobs run side by side. Without the repository secrets, the run can be green while no signed-in step ran. Look for the warning.

## When it runs

Pushes to `main`, pull requests, and manual start (`workflow_dispatch`). A newer run on the same branch cancels the older one. The workflow has read-only permission on the repository contents.

## Job 1: Static checks

Time limit 10 minutes. Node version from [`.nvmrc`](../../.nvmrc).

1. Check out the code and set up Node.
2. `npm ci`
3. `npm run check`, which runs `typecheck`, `lint` and `shell:check`.

## Job 2: End-to-end tests

Time limit 20 minutes. It does not wait for job 1. It reads the secrets `SAUCE_USERNAME` and `SAUCE_PASSWORD`.

1. Check out, set up Node, `npm ci`, and install Chromium.
2. Run the `public` project: tests that need no sign-in.
3. If `SAUCE_PASSWORD` is set, run the `chromium` project. It runs the `setup` project first. **Today there are no signed-in test files, so this step only signs in the five user types.**
4. If `SAUCE_PASSWORD` is not set, print the warning "Signed-in tests did not run". The job still passes. Secrets are also absent for pull requests from forks (copies of the repository).
5. Merge the reports and upload `playwright-report` for 14 days. These two steps run even after a failure.

If step 2 fails, steps 3 and 4 are skipped.

In CI, Playwright uses 2 workers, retries a failed test once, and refuses `test.only` (a setting that runs a single test).

## Known gaps

- **The merged report is probably incomplete.** Playwright's blob reporter empties `blob-report/` at the start of each run. So the second test step removes the results of the first. This was found by reading the code, not by watching a run.
- Only the password is checked. If the username secret is missing, sign-in as the standard user fails.
- The secret names belong to the practice app, inside a shared workflow.
- The test steps call `npx playwright` directly, not an npm script.
- The report may contain typed text from the sign-in steps, see [decision 0007](../decisions/0007-sign-in-by-setup-project.md).

## Check

Open a run. Both jobs are green and there is no "Signed-in tests did not run" warning.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Warning "Signed-in tests did not run" | Repository secrets are not set | A repository administrator adds both secrets |
| `Missing environment variable(s) SAUCE_USERNAME` | Username secret is missing | Add the secret |
| `Shell check failed` | A shell file names an app | Move the fact into the app pack or profile |
