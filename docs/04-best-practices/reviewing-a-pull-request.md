# Reviewing a pull request without reading code

> **Status:** `Working` for the evidence report, traceability, fault check and the CI job summary. No pull request has come from the agent pipeline yet.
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

## What you can check

1. **Checks:** the three CI jobs, "Static checks", "End-to-end tests" and "Quality gates", are green.
2. **Warnings:** CI may show `Signed-in tests will not run`, when the repository secret `TEST_ENV` is missing or incomplete. The run is then green but incomplete.
3. **Evidence report:** the description of the pull request should hold `.automan/evidence.md` from `npm run gates`. It has the verdict, eight gates, the criterion table and the fault table. How to read it: [stage 5](../02-onboarding/05-traceability-and-evidence.md).
4. **Stability and protected assertions:** CI runs them in the "Quality gates" job. The job summary of that job holds the evidence report that CI itself produced; compare it with the author's report.
5. **Changed or removed tests:** ask why any check was weakened, skipped or deleted.

## Criterion-to-test table

`npm run trace` generates it, and the evidence report includes it. Every criterion has a test or a written pending reason, and every test belongs to a criterion. Read the pending rows: they are not tested.

## Fault proof

A test that cannot fail is worthless. The fault check switches on one defect at a time and expects the related tests to fail. A survivor or an unproven test is a reason to send the change back.

## Good and bad review requests

| Bad | Good |
|---|---|
| "All green, please approve." | "AC1 and AC2 are covered by these two tests; here is the CI run, and here is AC2 failing when the total is wrong." |
| A test was deleted with no reason | "Removed because AC4 was withdrawn; see the story." |

## Before you share evidence

Files from signed-in runs can contain typed values. See [Sign-in](sign-in.md#known-risk-the-password-can-reach-the-report).

**Related:** [stage: blind review](../03-stages/09-blind-review.md), [stage: pull request](../03-stages/10-pull-request.md), [lesson: review a pull request](../02-onboarding/09-review-and-approve-a-pull-request.md).
