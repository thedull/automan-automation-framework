# Flaky test: stop it from hiding real failures

> **Status:** `Working` for detection (`failOnFlakyTests`, stability gate). The quarantine marking is `Planned`.
> **Audience:** QE | Developer | Agent
> **Time:** not measured yet

```mermaid
stateDiagram-v2
  [*] --> Trusted
  Trusted --> Suspect : passed only on retry
  Suspect --> Fixed : cause found and fixed
  Suspect --> Quarantined : not fixed yet, owner and deadline
  Quarantined --> Fixed : fixed before the deadline
  Quarantined --> Removed : removed in the open
  Fixed --> Trusted : stability gate passes
```

**In short:** a **flaky** test passes and fails with no change. In CI a test that passes only on retry still makes the run fail.

## Purpose

[`playwright.config.ts`](../../playwright.config.ts) sets, when the `CI` variable is set:

```ts
failOnFlakyTests: isCI,
retries: isCI ? 1 : 0,
```

The **retry** (running a failed test again) exists only to record a trace (a replayable recording). It does not turn the run green. On your machine there are no retries.

## Prerequisites

- The name of the test, from the log or report.

## Steps

1. Repeat the story's tests many times. The stability gate does this with 10 runs and no retry.

   ```bash
   npm run gates -- --story US-001
   ```

   **Expected** when stable: `- Stability ... passed`

2. Open the report or the CI trace and find what differs between a good and a bad run.
3. Fix the cause: wait for a visible result with a web-first assertion (one that retries until true), or make tests independent, see [waiting](../04-best-practices/assertions-and-waiting.md) and [isolation](../04-best-practices/test-isolation-and-data.md). Never a fixed wait or extra retries.
4. If you cannot fix it now, apply the quarantine policy. **Quarantine** means the test still exists but does not block. It needs a named owner (a role) and a deadline, written where the team looks. At the deadline, fix it or remove it openly. This repository has no tag or mechanism for it yet. `test.skip` and `test.fixme` are not an option: lint and the protected-assertions gate are against switching tests off.

## Check

The stability gate passes again.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Fails only in CI | Slower machine, 2 workers | Read the trace in the artifact; look for a missing wait on a result |
| Fails only when run with others | Shared data or session | Make the test set up its own state |

## Done when

- The test passes the stability gate, or it has an owner and a deadline.

Related: [rollout](../06-pipelines/rollout.md).

**Related:** [stage: gates](../03-stages/07-gates.md), [assertions and waiting](../04-best-practices/assertions-and-waiting.md), [test isolation](../04-best-practices/test-isolation-and-data.md).
