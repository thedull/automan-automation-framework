# Roll out: make the tests block without losing trust

> **Status:** `Planned` (this is the agreed policy; no automation supports it yet)
> **Audience:** Everyone
> **Time:** not measured yet; the report-only stage lasts at least two weeks

```mermaid
stateDiagram-v2
  [*] --> ReportOnly
  ReportOnly --> Blocking : two weeks with no false alarm
  Blocking --> ReportOnly : repeated false alarms
  state Blocking {
    [*] --> Trusted
    Trusted --> Quarantined : test is flaky
    Quarantined --> Trusted : fixed before deadline
  }
```

**In short:** first the tests only report. They block only after two weeks without false alarms. A flaky test is moved aside with an owner and a deadline.

## Purpose

People ignore a pipeline that fails for no reason. This policy protects trust in a red result.

Terms: a **false alarm** is a failed run when the product was fine. A **flaky** test passes and fails without any change. **Quarantine** means the test still exists but does not block.

## Prerequisites

- The tests run in the pipeline, see [joining an existing build](joining-an-existing-build.md).
- One person is named to watch the results.

## Steps

1. Run in report-only mode. A failure is visible but stops nothing.
2. Record every failure and its cause.
3. After two weeks with no false alarms, make the run blocking. The step back to report-only for repeated false alarms is a suggestion, not an agreed rule.
4. When a test is flaky, quarantine it. Write down an owner and a deadline. The team sets the deadline length.
5. At the deadline, fix the test or decide in the open to remove it.

## Rules for flaky tests

- Retries never count as a fix. CI retries a failed test once, to record a trace, and `failOnFlakyTests` still fails the run (see [`playwright.config.ts`](../../playwright.config.ts)). See the [flaky test runbook](../05-runbooks/flaky-test.md).
- Do not use `test.skip`. Lint rejects skipped tests. How quarantine is marked (for example with a tag) is Planned.

## Changed-only runs

Playwright can run only the tests affected by a change (`--only-changed`). Use it as a quick first signal only. It can miss tests, so the full suite still runs.

## Check

Each quarantined test has an owner and a date. No date is in the past.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| People merge over red runs | Too many false alarms | Go back to report-only and fix the causes |
| Quarantine list only grows | Deadlines are not followed | Review the list at a fixed team meeting |

## Done when

- The run blocks, and each red result leads to an action.
