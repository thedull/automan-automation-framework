# Repair a failed gate without weakening the test

> **Status:** Locator repair without AI is `Working`. Repair by an AI agent inside the pipeline is `Planned` (not run yet).
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart TD
  F["A gate failed"] --> Q{"Why?"}
  Q -- "locator broken by an interface change" --> H["npm run heal, then --apply"]
  Q -- "mistake in new code" --> C["Agent fixes it"]
  Q -- "app behaves differently from the story" --> B["Stop: report a suspected product bug"]
  H --> G["Run all gates again"]
  C --> G
```

**In short:** repairs change how the test finds things, never what it expects. At most three rounds; then stop and report.

## Purpose

See [decision 0009](../decisions/0009-self-healing-in-the-open.md).

## Prerequisites

- An evidence report with a failed gate.

## Steps

1. Read the failed row and decide the cause, using the diagram.
2. For a broken locator, follow [locator broken](../05-runbooks/locator-broken-healing.md). `--apply` does not rewrite locators scoped to a component or written in a shared base class; edit those by hand.
3. For other causes, follow [red build](../05-runbooks/red-build.md).
4. Run the gates again.

   ```bash
   npm run gates -- --story US-001
   ```

   **Expected:** `All gates passed.`

Never: remove or loosen an assertion, add `skip`, `fixme` or `fail`, add a retry, a longer timeout or a fixed wait.

Take care with the generated [`playwright-test-healer` agent](../../.claude/agents/playwright-test-healer.md). Its own instructions allow editing assertions and marking a test `test.fixme()`. The rules of this repository forbid both. Say so when you use it, and review its changes.

## Check

The diff changes page objects or new code only, and all gates pass.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Still red after three rounds | The problem is not one an agent should fix | Open a draft pull request that says what failed |

## Done when

- All gates pass with no weakened check, or a clear red report exists.

**Related:** [lesson: when something breaks](../02-onboarding/07-when-something-breaks.md), [runbook: broken locator](../05-runbooks/locator-broken-healing.md), [locators](../04-best-practices/locators.md).
