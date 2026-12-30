# Stage 2: read a test

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 40 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart LR
  B["Before each test: open the sign-in page"] --> A["Action: what the user does"] --> C["Checks: what must be true"]
```

**In short:** an automated test is a test case: a precondition, steps and expected results. You can read it without knowing how to program.

## Goal

Read [`login.public.spec.ts`](../../tests/saucedemo/login.public.spec.ts) and say what is checked and what is not.

## Why this matters to a tester

A test can be green and check almost nothing. Only reading the checks tells you what "passed" means. This is your test design skill applied to code.

## The file, part by part

**The top.**

```ts
// story: stories/saucedemo/US-001-sign-in.md
import { expect, test } from '../../src/apps/saucedemo/fixtures/index.ts';
```

A line starting `//` is a comment for people: it names the story. `import` takes two tools from this application's **fixtures**. A fixture is a prepared thing that a test can ask for by name. `test` declares a test. `expect` states a check.

**The group and the precondition.**

```ts
test.describe('US-001 Sign in to the shop, signed out', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await test.step('Given I am on the sign-in page', async () => {
      await loginPage.goto();
    });
  });
```

| Words | Meaning for a tester |
|---|---|
| `test.describe` | A group of test cases with a title |
| `tag: '@smoke'` | A label on every test in the group |
| `test.beforeEach` | The precondition, done before each test |
| `({ loginPage })` | "Give me the sign-in page fixture" |
| `test.step` | A named step. The name appears in the report |
| `await` | Wait until this is finished before the next line |
| `goto()` | Open the page |

**One test, line by line.**

```ts
  test('a username is required', { tag: '@US-001-AC2' }, async ({ loginPage, page }) => {
    await test.step('When I submit the form without a username', async () => {
      await loginPage.submit();
    });

    await test.step('Then I see the error "Username is required"', async () => {
      await expect(loginPage.error).toBeVisible();
      await expect(loginPage.error).toContainText('Username is required');
    });

    await test.step('And I stay on the sign-in page', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });
```

- The title is the test case name.
- The tag links it to criterion AC2 of the story.
- `page` is the browser tab.
- `submit()` clicks the Login button.
- Each `expect(...)` is an **assertion**: a check that fails the test if it is wrong.
- `toBeVisible()`: the user can see it. `toContainText(...)`: it includes these words.
- `toHaveURL(/\/$/)`: the address ends with `/`, so we are still on the first page. The text between `/` marks is a text pattern.

Two more tests for this story, a valid account and a locked-out account, are in [`login.spec.ts`](../../tests/saucedemo/login.spec.ts). They type real credentials, so they run only with the credentials file, start signed out, and switch trace and screenshots off.

The step names repeat the Given, When, Then lines of the [`.feature` file](../../stories/saucedemo/US-001-sign-in.feature). Compare them side by side.

**The other checks you will see.** `toBeEditable()`: you can type in the field. `toBeEnabled()`: you can press the button. `username.fill(...)` types into a field. `signIn(...)` types both fields and clicks Login. `profile` holds facts about the application, such as the address of the catalogue page.

An assertion waits. Playwright tries it again for up to 5 seconds before it fails. So tests need no fixed pauses.

## Exercises

1. Which criterion does the last test prove, and which three things does it check?

<details><summary>Solution</summary>

AC5. The address returns to the first page, the error message is visible, and the message says the catalogue can only be opened when signed in.
</details>

2. The test "a username is required" checks three things. Name one thing a manual tester might also look at that is **not** checked.

<details><summary>Solution</summary>

Examples: the colour or position of the message, the red marks on the fields, whether the message can be closed, whether it disappears after a correct entry. A test checks only what is written.
</details>

3. Change one expected result and watch the test fail. In [`login.public.spec.ts`](../../tests/saucedemo/login.public.spec.ts), change `toContainText('Username is required')` to `toContainText('Username is mandatory')`. Save, run the public tests, then undo.

<details><summary>Solution</summary>

```bash
npm run test:public
```

**Expected:** `1 failed`, `5 passed`, with `Expected substring: "Username is mandatory"` and `Received string: "Epic sadface: Username is required"`. The application is right and the test is now wrong. A red test is not always a product bug. Undo:

```bash
git restore tests/saucedemo/login.public.spec.ts
```
</details>

## Quiz

1. What is a fixture?
2. What is the difference between an action and an assertion?
3. Why does the test not wait 3 seconds after clicking?
4. What does the tag `@US-001-AC4` tell you?

<details><summary>Answers</summary>

1. A prepared thing a test asks for by name, such as the sign-in page.
2. An action does something. An assertion checks something and can fail the test.
3. The assertion itself waits and tries again, up to 5 seconds.
4. The test proves criterion 4 of story US-001.
</details>

## Ask your agent

```text
Read tests/saucedemo/login.public.spec.ts. For each test, list precondition, steps and expected results as a manual test case table. Do not change any file.
```

```text
For criterion AC2 of US-001, what could be wrong on the page while the test still passes? Give me a list, do not change any file.
```

Next: [Read a page object](03-read-a-page-object.md).

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [assertions and waiting](../04-best-practices/assertions-and-waiting.md).
