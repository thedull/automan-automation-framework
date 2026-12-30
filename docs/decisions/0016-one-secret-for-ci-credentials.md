# 0016: One secret holds the CI test credentials

**Status:** Accepted. Built.

## Context

The shell must not name any application, but each application needs different credential variables. A **secret** is a value GitHub stores for CI and hides in logs. An early design passed every repository secret (`toJSON(secrets)`) to a step. GitHub marked that run "action required" as possibly malicious.

## Options considered

| Option | Good | Bad |
|---|---|---|
| One secret, `TEST_ENV`, with `KEY=VALUE` lines | Workflow names no application. Same format as the local file. A step gets only test credentials. | A tool must split and mask the values. |
| All secrets to the step | No application names, no extra format. | Gives a step far more than it needs. GitHub held the run. |
| One secret per variable, named in the workflow | Plain GitHub behaviour. | The shared workflow names application facts. |

## Decision

One repository secret, `TEST_ENV`. [`ci-env.ts`](../../tools/ci-env.ts) reads it, masks each value in the log, writes a git-ignored `.env`, and reports whether every variable named in the app profile is present.

## Consequences

- If a variable is missing, CI warns and runs only what needs no sign-in. The run can be green, so read the warnings.
- Changing one value means storing the whole secret again.
- Masking hides exact values only, not changed forms of them.
- Portability must not weaken security: a workflow asks only for what it uses. See [the runbook](../05-runbooks/workflow-blocked-by-github.md).

## How we will know it was wrong

- A value appears in a log or artifact.
- Different jobs need different credentials and one secret gives too much to each.
