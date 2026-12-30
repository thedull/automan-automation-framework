# Stage 9: review and approve a pull request

> **Status:** `Working` for reading the evidence and CI checks. No pull request has come out of the agent pipeline yet.
> **Audience:** QE
> **Time:** about 30 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart TD
  A["Open the pull request"] --> B{"All CI jobs green, no warnings?"}
  B -- "no" --> X["Send back"]
  B -- "yes" --> C{"My criteria covered, pending ones acceptable?"}
  C -- "no" --> X
  C -- "yes" --> D{"Tests proven able to fail, nothing weakened?"}
  D -- "no" --> X
  D -- "yes" --> E["Approve. A person merges"]
```

**In short:** a **pull request** (PR) is a proposed change waiting for review. You judge it from evidence: what was tested, whether the tests can fail, and what was left out.

## Goal

Accept or send back a change, and say why.

## Why this matters to a tester

Your approval puts your judgement on the record. A green colour alone is not evidence.

## Steps

1. Read the title and description. Which story and criteria?
2. Open the checks. **CI** (a server that runs the checks automatically) has three jobs: "Static checks", "End-to-end tests" and "Quality gates". All must be green.
3. Look for the warning `Signed-in tests will not run`. With it, green means only the public tests ran.
4. Read the evidence report in the description, as in [stage 5](05-traceability-and-evidence.md). CI also produces its own report: open the "Quality gates" job and read the job summary. It includes the Stability and Protected assertions gates.
5. Compare the test names and step names with your criteria.
6. Ask about every removed or changed check.
7. Approve, or write what is missing. GitHub does not let you approve a pull request that you opened yourself.

To list open pull requests from the terminal (needs the GitHub CLI, signed in):

```bash
gh pr list
```

Full checklist: [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md).

## Exercises

The rows below are made up for practice. Decide: approve or send back?

1. Verdict "all gates passed". The change is about the catalogue page. A note says signed-in tests were not run.

<details><summary>Solution</summary>

Send back. The catalogue needs sign-in, so the new behaviour was not tested.
</details>

2. `| Protected assertions | ... | **FAILED** | login.public.spec.ts: assertion removed or changed: ... |`

<details><summary>Solution</summary>

Send back, unless the author shows that an approved story changed the expected result.
</details>

3. All gates pass. Traceability shows your most important criterion as `pending: no time`.

<details><summary>Solution</summary>

Send back, or approve only if the team agrees in writing that it will be tested another way. A pending row does not fail the gate, so you must catch it.
</details>

4. All gates pass, all your criteria are covered, fault check is 100 percent, but the description says "I could not verify the message text on a real account".

<details><summary>Solution</summary>

This is an honest report. Ask how and when it will be verified. Approve only if the risk is acceptable to you.
</details>

## Quiz

1. Name two things a green CI run does not prove.
2. Where do you find the evidence report that CI produced?
3. Who merges?

<details><summary>Answers</summary>

1. For example: that signed-in tests ran; that pending criteria are tested; that your criteria are the right ones.
2. In the job summary of the "Quality gates" job.
3. A person.
</details>

## Ask your agent

```text
Review pull request <number> against stories/saucedemo/US-001-sign-in.md. For each criterion, show the test and the check that proves it. List what is not proven. Do not approve or merge.
```

Next: [Change a page object yourself](10-change-a-page-object-yourself.md).

**Related:** [stage: pull request](../03-stages/10-pull-request.md), [reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md).
