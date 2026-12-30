# Reviewing a pull request without reading code

> **Status:** `Planned` for the evidence report, traceability and fault check. CI checks exist in the workflow file.
> **Audience:** QE, Lead
> **Time:** about 15 minutes per pull request

```mermaid
flowchart TD
  A["Open the pull request"] --> B{"Checks green?"}
  B -->|"no"| X["Send back"]
  B -->|"yes"| C{"Signed-in tests really ran?"}
  C -->|"no"| X
  C -->|"yes"| D{"Each criterion has a test?"}
  D -->|"no"| X
  D -->|"yes"| E{"Proof each test can fail?"}
  E -->|"no"| X
  E -->|"yes"| F["Approve"]
```

**In short:** you judge whether the tests check your criteria and can fail. You do not need to read the code. A green result alone is not proof.

## What you can check today

1. **Checks:** both CI jobs, "Static checks" and "End-to-end tests", are green.
2. **Warnings:** CI may show `Signed-in tests did not run`. The run is then green but incomplete.
3. **Report:** download the `playwright-report` artifact. Note: today the report may hold only the last test command of the CI run, so also read the test list in the job log.
4. **Test names:** ask the author for the list of tests added, and compare it with your criteria.
5. **Changed or removed tests:** ask why any check was weakened, skipped or deleted.

## Criterion-to-test table

Ask for this table in the description of the pull request. Today a person writes it; generating it is `Planned`.

| Criterion | Test name | Result | Evidence |
|---|---|---|---|
| AC1: removing an item takes it out | removing an item updates the total | passed | link to CI run |
| AC3: empty cart cannot check out | (none) | missing | send back |

Every criterion has a test, and every test belongs to a criterion.

## Evidence report (`Planned`)

A generated report per story with the table, step results and screenshots.

## Fault proof (`Planned` as a gate)

A test that cannot fail is worthless. Ask the author to show one run where the behaviour is broken and the test turns red. The Sauce Demo profile lists faulty user types for this (`problem`, `error`, `visual`), but no automated fault check exists yet.

## Good and bad review requests

| Bad | Good |
|---|---|
| "All green, please approve." | "AC1 and AC2 are covered by these two tests; here is the CI run, and here is AC2 failing when the total is wrong." |
| A test was deleted with no reason | "Removed because AC4 was withdrawn; see the story." |

## Before you share evidence

Reports from signed-in runs can contain the typed password. See [Sign-in](sign-in.md#known-risk-the-password-can-reach-the-report).
