# CI today: understand what the current workflow does

> **Status:** `Working` (describes [`ci.yml`](../../.github/workflows/ci.yml) as written; this page does not report run results)
> **Audience:** Developer | Agent | QE

```mermaid
flowchart TD
  T["Push to main, pull request, or manual start"] --> C["Job: Static checks"]
  T --> E["Job: End-to-end tests"]
  T --> G["Job: Quality gates"]
  C --> C1["npm run check"]
  E --> Q{"TEST_ENV complete?"}
  Q -- "yes" --> S["All tests"]
  Q -- "no" --> P["Public tests only, with a warning"]
  S --> R["Build report, scan for secrets, upload"]
  P --> R
  G --> G1["sign in if possible, npm run gates, job summary, drift, healer proof, handbook"]
```

**In short:** three jobs run side by side. The quality gates job runs the same `npm run gates` as your machine and publishes the evidence report as the job summary. Without the `TEST_ENV` secret the run can be green while nothing signed in ran. Look for the warning.

## When it runs

Pushes to `main`, pull requests, and manual start (`workflow_dispatch`). A newer run on the same branch cancels the older one. The workflow has read-only permission on the repository contents.

## Job 1: Static checks

Time limit 10 minutes. Node version from [`.nvmrc`](../../.nvmrc). Runs `npm ci` and `npm run check` (types, lint, shell border, knowledge files).

## Job 2: End-to-end tests

Time limit 20 minutes.

1. Set up Node, `npm ci`, install Chromium.
2. [`ci-env.ts`](../../tools/ci-env.ts) reads the one secret `TEST_ENV`, see [decision 0016](../decisions/0016-one-secret-for-ci-credentials.md).
3. If every variable is present, `npx playwright test` runs all projects in one command. Today that is the public tests, the sign-in setup and one signed-in seed test.
4. If not, only the `public` project runs, with the warning `Signed-in tests will not run`. Pull requests from forks get no secrets.
5. Merge the report.
6. `npm run scan:artifacts` searches for password values. On a hit the folders are deleted and the job fails.
7. Upload `playwright-report` for 14 days.

Steps 5 to 7 also run after a failed test. In CI, Playwright uses 2 workers, retries a failed test once, fails the run if a test is flaky, and refuses `test.only`.

## Job 3: Quality gates

Time limit 30 minutes. The checkout fetches the full history, so that the base branch exists.

1. Set up Node, `npm ci`, install Chromium.
2. Load `TEST_ENV` as in job 2.
3. If every variable is present, sign in and save the sessions (`npx playwright test --project=setup`).
4. Run all [gates](../03-stages/07-gates.md):

   ```bash
   npm run gates -- --base origin/<base>
   ```

   `<base>` is the target branch of a pull request, otherwise `main`. This includes the Stability and Protected assertions gates.
5. Publish `.automan/evidence.md` as the job summary, also when a gate failed.
6. Run `npm run knowledge:drift`, `npm run test:heal` and `npm run docs:check`. They do not run when an earlier step failed.

## Known gaps

- Without a complete `TEST_ENV`, the gates job has no saved session. Only public tests are tested and fault-checked, and signed-in states are skipped, while the job can stay green.
- On a push to `main`, the base `origin/main` is the pushed commit itself, so the Protected assertions gate has nothing to compare. It is meaningful on pull requests.
- The gates job does not upload its `.automan/` reports. Only the job summary is kept.
- The end-to-end job calls `npx playwright` directly, not an npm script.

More open problems: [known issues](../lessons/known-issues.md).

## Check

Open a run. All three jobs are green and there is no `Signed-in tests will not run` warning.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Warning `Signed-in tests will not run` | `TEST_ENV` is missing or lacks a variable | A repository administrator [stores it](../01-setup/03-credentials.md) |
| `Shell check failed` | A shell file names an app | Move the fact into the app pack or profile |
| `Drift in N file(s):` | The live app changed | [Knowledge drift](../05-runbooks/knowledge-drift.md) |
| `no base "..." to compare with; nothing checked` (the gate fails in CI) | The base branch was not fetched | Keep `fetch-depth: 0` in the checkout |
| `Fault check FAILED` | A weak or unproven test | [Survivor](../05-runbooks/fault-check-survivor.md) |
| Run shows "action required" | GitHub held the workflow | [Blocked workflow](../05-runbooks/workflow-blocked-by-github.md) |
