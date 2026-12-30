# Run the gates: read the evidence report

> **Status:** `Working` ([`gates.ts`](../../tools/gates.ts)). Without a saved session, only public tests are covered. All eight pass for the practice app.
> **Audience:** QE | Agent
> **Time:** about four minutes with a saved session, under a minute without

```mermaid
flowchart LR
  A["Static checks"] --> B["Tests"] --> C["Stability"] --> D["Traceability"] --> E["Fault check"] --> F["Protected assertions"] --> G["Locators"] --> H["No secrets"] --> R["evidence.md"]
```

**In short:** one command runs eight gates. It never stops at the first failure, so one report shows everything that is wrong.

## Purpose

The QE judges a change from evidence, without reading code, see [decision 0010](../decisions/0010-quality-gates-before-a-pull-request.md).

## Prerequisites

- `npm ci` and the browser installed, see [setup](../01-setup/02-clone-and-install.md).
- Do not run another npm command in the same folder at the same time. The gates share files in `.automan/`.

## Steps

1. Run the gates. `--story` limits only the stability runs to one story.

   ```bash
   npm run gates
   ```

   **Expected** (with a saved session; times differ):

   ```text
   Gates for app "saucedemo"
   - Static checks ... passed (3s)
   - Tests ... passed (6s)
   - Stability ... passed (38s)
   - Traceability ... passed (1s)
   - Fault check ... passed (178s)
   - Protected assertions ... passed
   - Locators ... passed (7s)
   - No secrets in artifacts ... passed (0s)

   All gates passed. Evidence report: .automan/evidence.md
   ```

   Without a saved session the first line ends `(public tests only: no saved session)`.

   The run also writes the HTML report from its normal "Tests" run, so `npm run report` afterwards shows that run.

   **Warning:** a manual fault run (`FAULT=<id> npm run test:public`, or `FAULT=<id> npx playwright test ...`) replaces the HTML report with tests that fail on purpose. Do not share that report as a result. A normal test run (`npm run test:public`) or `npm run gates` restores it.

2. Open `.automan/evidence.md`. Read the verdict line, then any warning under it, then the gate table.

   > **Verdict: all gates passed.** Commit `46431e0`.

   Without a saved session a warning follows: `Signed-in tests were not run: no saved session on this machine.`

### Gate 1: Static checks

| | |
|---|---|
| Rule | Types, lint, shell boundary and knowledge files are clean |
| Why | Catches mistakes without running the app, and keeps application names out of the shell |
| Fails when | `npm run check` fails: a type or lint error, an app name in the shell, or a map entry without evidence |

Passing row:

```text
| Static checks | Types, lint, shell boundary and knowledge files are clean | passed | Knowledge check passed. | 3s |
```

A real failing run, while another file in the repository had a lint error:

```text
| Static checks | Types, lint, shell boundary and knowledge files are clean | **FAILED** | 74:18 error Passing a string to String() does not change the type or value of the string ... ✖ 1 problem (1 error, 0 warnings) | 2s |
```

### Gate 2: Tests

| | |
|---|---|
| Rule | Every test passes |
| Why | The basic result |
| Fails when | Any test fails |

```text
| Tests | Every test passes | passed | 34 passed (5.2s) | 6s |
```

### Gate 3: Stability

| | |
|---|---|
| Rule | 10 runs in a row with no retry |
| Why | A **flaky** test (passes and fails with no change) destroys trust |
| Fails when | One of the repeated runs fails |

```text
| Stability | 10 runs in a row with no retry | passed | 295 passed (37.4s) | 38s |
```

295 is 29 tests (27 for stories and 2 seeds) 10 times each, plus the 5 sign-ins once. See [flaky test](../05-runbooks/flaky-test.md).

### Gate 4: Traceability

| | |
|---|---|
| Rule | Every criterion has a scenario and a test |
| Why | No criterion is forgotten, and no test is without a reason |
| Fails when | A criterion has no scenario or no test (unless marked `pending`), or a test has no valid tag |

```text
| Traceability | Every criterion has a scenario and a test | passed | 5 story(ies), 30 criteria, 3 pending, 0 gap(s). | 1s |
```

Further down, the report shows each criterion. **Read the pending rows: they are not tested.**

```text
| US-005 (provisional) | AC1: The menu offers Logout. | 1 | - | pending: reserved for the first run of the automate pipeline, after a person approves the story |
```

A pending criterion does not fail the gate.

Tests tagged `@seed` are exempt. They are starting templates for generated tests, not proof of a criterion, so they need no criterion tag and Traceability leaves them out.

### Gate 5: Fault check

| | |
|---|---|
| Rule | Every test fails when its behavior is broken |
| Why | A test that cannot fail proves nothing |
| Fails when | A test survives its fault, or no fault targets a test |

```text
| Fault check | Every test fails when its behavior is broken | passed | Tests proven able to fail: 27 of 27. | 178s |
```

**Why "27 of 27" when there are 34 tests?** Five are the sign-ins of the setup project. Two are tagged `@seed`: templates, which the fault check leaves out. It still runs in the Tests gate.

Each fault runs only the tests tagged with the criteria it names. So a fault can list 1 targeted test although it would break more tests.

See [faults](06-faults.md).

### Gate 6: Protected assertions

| | |
|---|---|
| Rule | No assertion removed, no test skipped |
| Why | The easiest way to get green is to weaken the test |
| Fails when | Compared with `origin/main`, a line with `expect(`, `expect.soft(` or `expect.poll(` is removed or changed in an existing test file, or `skip`, `fixme` or `fail` is added |

```text
| Protected assertions | No assertion removed, no test skipped | passed | no assertion weakened compared with origin/main | 0s |
```

A finding looks like `file: assertion removed or changed: ...` (from the code). A deliberate change also fails here; a person decides. If the base branch does not exist, the gate says `nothing checked`: it passes on your machine and fails in CI. Limit: it looks only at files under `tests/`.

### Gate 7: Locators

| | |
|---|---|
| Rule | Every page-object locator finds its element |
| Why | Finds interface changes, also for locators that no test uses today |
| Fails when | A recorded locator no longer finds exactly one element |

```text
| Locators | Every page-object locator finds its element | passed | All 30 locator(s) still find their element. | 7s |
```

Only locators with a recorded fingerprint are checked. Without a saved session the signed-in ones are skipped, yet the detail still counts them ([known issues](../lessons/known-issues.md)). See [broken locator](../05-runbooks/locator-broken-healing.md).

### Gate 8: No secrets in artifacts

| | |
|---|---|
| Rule | Reports and traces contain no secret value |
| Why | Reports are shared, and in CI they are uploaded |
| Fails when | The value of a password variable is found. The report folders are then deleted |

```text
| No secrets in artifacts | Reports and traces contain no secret value | passed | Artifact scan: no password variables are set, so nothing can have leaked. | 0s |
```

This detail means **nothing was scanned**. See [secret found](../05-runbooks/secret-found-in-artifacts.md).

## Check

The command ends with `All gates passed.` and exit code 0.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `At least one gate FAILED.` | See the table in the report | [Red build](../05-runbooks/red-build.md) |
| The report shows tables for another app | Another command wrote to `.automan/` during the run; all app packs share that folder ([known issues](../lessons/known-issues.md)) | Run the gates again, alone |

## Done when

- The verdict is "all gates passed", and you have read the warnings and pending criteria.

**CI runs the same gates.** The CI "Quality gates" job runs `npm run gates` and publishes the report as its job summary, see [CI today](../06-pipelines/ci-today.md).

**Related:** [lesson: evidence](../02-onboarding/05-traceability-and-evidence.md), [runbook: red build](../05-runbooks/red-build.md), [runbook: flaky test](../05-runbooks/flaky-test.md), [runbook: secret found](../05-runbooks/secret-found-in-artifacts.md).
