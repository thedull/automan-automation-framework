# Stage 7: when something breaks

> **Status:** `Working` (checking and repairing locators). Repair by an AI agent has not been exercised.
> **Audience:** QE
> **Time:** about 45 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart TD
  R["A test is red"] --> Q{"What is the cause?"}
  Q -- "application does the wrong thing" --> B["Product bug: report it"]
  Q -- "element renamed or moved" --> I["Interface change: heal the locator"]
  Q -- "wrong data, site down, missing session" --> D["Data or environment: fix that"]
  Q -- "sometimes slow" --> T["Timing: wait on a visible result"]
  Q -- "behaviour changed on purpose" --> C["Intended change: update story first"]
```

**In short:** sort the failure first, then act. **Healing** means repairing a locator after the page changed. Never make a test green by weakening it.

## Goal

Classify a failure and use the locator healer safely.

## Why this matters to a tester

Triage is your strongest skill. The tool cannot decide whether a change is a bug or a wish of the product team. You can.

## The five causes

| Cause | Typical sign | Action | May heal? |
|---|---|---|---|
| Product bug | Element found, wrong result | Bug report | No |
| Interface change | "element(s) not found", but the user can still do the task | Repair the locator | Yes |
| Data or environment | Sign-in message, many unrelated failures, site not reachable | Fix the setup | No |
| Timing | Passes and fails with no change | Wait for a visible result, never a fixed pause | Yes, carefully |
| Intended change | New behaviour, agreed by the team | Update story, approve, then tests | No |

## Steps

1. Check every locator against the live page.

   ```bash
   npm run heal
   ```

   **Expected** when healthy:

   ```text
     skipped state inventory: no saved session for user "standard" (run the tests once to sign in)
   ...
   All 30 locator(s) still find their element.
   ```

   Read the `skipped state` lines: without a saved session the locators of signed-in pages were **not** checked, although the last line counts them ([known issues](../lessons/known-issues.md)). The examples here are on the sign-in page, which is checked.

   When one is broken you get a report with `Before`, `After`, `Method` and `Confidence`, also saved to `.automan/heal-report.md`. The command then ends as failed. That is intended: the run stays red until a person reviews the repair.

The tool compares the page with a **fingerprint**: what was recorded about the element while the locator worked. `npm run heal` only proposes. `npm run heal -- --apply` writes the repair into the page object. Details: [locator runbook](../05-runbooks/locator-broken-healing.md).

## Exercises

1. Break a locator. In [`login.page.ts`](../../src/apps/saucedemo/pages/login.page.ts), change `name: 'Login'` to `name: 'Log in'`. Run the public tests, then the healer. Read the proposal. Undo.

<details><summary>Solution</summary>

```bash
npm run test:public
```

**Expected:** failures with `element(s) not found` for `getByRole('button', { name: 'Log in' })`. Some tests wait 30 seconds before they fail.

```bash
npm run heal
```

**Expected:**

```text
Locators broken: 1. Repairs proposed: 1. Refused: 0.

## LoginPage.loginButton (state `login`)

- Before: `page.getByRole('button', { name: 'Log in' })`
- After: `page.getByRole('button', { name: 'Login' })`
- Method: similarity
- What changed in the app: element unchanged; locator expression was wrong
- Confidence: score 1.00, lead over the next element 1.00
```

The report says the application did not change: the locator was wrong. `score` is how similar the found element is to the recorded one (0 to 1). `lead` is how far ahead it is of the next candidate. Undo:

```bash
git restore src/apps/saucedemo/pages/login.page.ts
```
</details>

2. Break the test id. Change `getByTestId('error')` to `getByTestId('error-message')`. Run the healer. Is the proposal right? Undo.

<details><summary>Solution</summary>

```bash
npm run heal
```

**Expected:** `LoginPage.error`, `After: page.getByTestId('error')`, similarity, score 1.00. It is right.

```bash
git restore src/apps/saucedemo/pages/login.page.ts
```
</details>

3. Classify: a test shows `Expected substring: "Username is required"`, `Received string: "Something went wrong"`. The log says the locator resolved to one element. Which cause? Would you heal?

<details><summary>Solution</summary>

The element was found, so this is not a locator problem. It is a product bug or an intended change. Do not heal. Ask whether the new text was agreed.
</details>

4. Classify: a signed-in test fails with `Missing environment variable(s) ...`.

<details><summary>Solution</summary>

Data or environment. See the [session runbook](../05-runbooks/expired-or-missing-session.md).
</details>

## Quiz

1. Why does `npm run heal` end as failed even when it has a good proposal?
2. Which causes may be healed?
3. What must happen before an intended change reaches the tests?

<details><summary>Answers</summary>

1. So that a broken locator is never silent; a person reviews the repair.
2. Interface change and timing only.
3. The story and criteria are updated and approved by a person.
</details>

## Ask your agent

```text
A test failed. Run it again, then classify the cause as product bug, interface change, data or environment, timing or intended change. Show your evidence. Do not change any file yet.
```

```text
Run npm run heal and explain the proposal to me. Do not use --apply until I say yes.
```

Next: [Automate a story with the agent](08-automate-a-story-with-the-agent.md).

**Related:** [stage: repair](../03-stages/08-repair.md), [runbook: red build](../05-runbooks/red-build.md), [runbook: broken locator](../05-runbooks/locator-broken-healing.md).
