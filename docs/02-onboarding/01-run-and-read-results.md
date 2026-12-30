# Stage 1: run the tests and read the results

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 40 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart LR
  D["npm run doctor"] --> R["npm run test:public"] --> P{"Passed?"}
  P -- "yes" --> H["Read the report"]
  P -- "no" --> F["Read the message, the screenshot and the trace"]
```

**In short:** you run the tests, then you break the application on purpose and learn to read what a failure tells you.

## Goal

Run the tests, open the HTML report, and explain a failure in your own words.

## Why this matters to a tester

In manual testing you see the screen yourself. With automation you see only what the run recorded. If you can read a failure, you can write a good bug report. If you cannot, a red result is only noise.

## Steps

1. Check that your machine is ready.

   ```bash
   npm run doctor
   ```

   **Expected** (your versions and folders differ):

   ```text
   Doctor for app "saucedemo"

     [ok  ] Node.js: v26.10.0
     [ok  ] Dependencies: node_modules
     [ok  ] Browser: Chromium for Playwright
     [ok  ] git: git version 2.54.0 (Apple Git-157)
     [ok  ] GitHub CLI: gh signed in
     [todo] Credentials file: /Users/<you>/.config/automan/.env not found
   ...
   Ready for public tests. 8 item(s) still needed for signed-in tests.
   ```

   `[ok]` is ready. `[todo]` is needed only for signed-in tests. `[FAIL]` blocks you; the line under it says how to fix it.

2. Run the tests that need no sign-in.

   ```bash
   npm run test:public
   ```

   **Expected** (times and line order differ):

   ```text
   Running 6 tests using 6 workers
     ✓  6 [public] › tests/saucedemo/login.public.spec.ts:11:3 › US-001 Sign in to the shop, signed out › the sign-in form is offered @smoke @US-001-AC1 (352ms)
     ...
     6 passed (880ms)
   ```

   Read one line: project (`public`), file and line, group name, test name, tags, time. A **tag** is a label. `@US-001-AC2` means "this test proves criterion 2 of story US-001". Five tests belong to the story. The sixth is a small starting example called the seed.

3. Open the report. Press `Ctrl+C` in the terminal when you finish.

   ```bash
   npm run report
   ```

   **Expected:** `Serving HTML report at http://localhost:9323. Press Ctrl+C to quit.` Click a test to see its steps in plain words.

4. Now break the application on purpose. A **fault** is a deliberate defect that the tests switch on inside the browser. The real web site is not changed.

   **Warning:** a manual fault run (`FAULT=<id> npm run test:public`, or `FAULT=<id> npx playwright test ...`) replaces the HTML report with tests that fail on purpose. Do not share that report as a result. A normal test run (`npm run test:public`) or `npm run gates` restores it.

   ```bash
   FAULT=sign-in-error-wrong-text npm run test:public
   ```

   **Expected:** `4 failed` and `2 passed`. One failure looks like this:

   ```text
   Error: expect(locator).toContainText(expected) failed

   Locator: getByTestId('error')
   Expected substring: "Username is required"
   Received string:    "Something went wrong"
   Timeout: 5000ms
   ```

   Read it as a bug report: **where** (`Locator`, the error message area), **expected**, **actual** (`Received`), and how long the test waited.

5. Look at the same failure as a **trace**: a recording you can replay step by step. Traces are not recorded on a normal local run, so ask for one.

   ```bash
   FAULT=sign-in-error-wrong-text npx playwright test --project=public --grep "US-001-AC2" --trace=on
   ```

   **Expected:** `1 failed`, and above it a line that starts `npx playwright show-trace` with the path of `trace.zip`.

6. Open the trace. Copy the path from your own output if it differs.

   ```bash
   npx playwright show-trace test-results/login.public-US-001-Sign-i-ee4bc--out-a-username-is-required-public/trace.zip
   ```

   **Expected:** a window with a timeline of actions. Click an action to see the page at that moment (this window was not observed while writing this page). You can also open the trace from the HTML report.

Each test run replaces the report and the `test-results/` folder. Read them before you run again. When you finish the fault steps and exercises, run `npm run test:public` once to restore a normal report.

## Exercises

1. Run the fault `sign-in-button-missing`. Which tests fail? Why do more tests fail than the one about the button?

<details><summary>Solution</summary>

```bash
FAULT=sign-in-button-missing npm run test:public
```

The form test (AC1) fails: the Login button is "not found". The seed test fails too. The tests for AC2, AC3 and AC4 also fail, after 30 seconds, because they need to click the button. The shop-page test (AC5) passes because it never clicks. One defect can break many tests. Look for the common cause before you write many bug reports.
</details>

2. Run the fault `shop-open-to-signed-out-visitors`. Write a two-line bug report from the output.

<details><summary>Solution</summary>

```bash
FAULT=shop-open-to-signed-out-visitors npm run test:public
```

One test fails (AC5). Expected: a signed-out visitor who opens the catalogue is returned to the sign-in page. Actual: the address stays `https://www.saucedemo.com/inventory.html`. This would be a serious access problem.
</details>

3. Run the fault `sign-in-error-hidden`. How is its message different from the wrong-text fault?

<details><summary>Solution</summary>

```bash
FAULT=sign-in-error-hidden npm run test:public
```

The message is `toBeVisible() failed`, `Expected: visible`, `Received: hidden`. The message exists in the page but the user cannot see it.
</details>

## Quiz

1. What does `6 passed` prove?
2. In a failure, which two lines are your "expected result" and "actual result"?
3. Where is the report, and what happens to it on the next run?
4. Does `FAULT=...` change the public web site?

<details><summary>Answers</summary>

1. Only that these six checks passed. Other behaviour is not tested.
2. `Expected ...` and `Received ...`.
3. In `playwright-report/`. The next run replaces it.
4. No. It changes the page only inside the test browser.
</details>

## Ask your agent

```text
Run npm run test:public and explain the result to me as a manual tester. Say which story criterion each test proves. Do not change any file.
```

```text
Run FAULT=sign-in-error-wrong-text npm run test:public. Turn one failure into a bug report with steps, expected result and actual result. Do not change any file.
```

Next: [Read a test](02-read-a-test.md).

**Related:** [setup: first green test](../01-setup/04-first-green-test.md), [troubleshooting](../01-setup/05-troubleshooting.md).
