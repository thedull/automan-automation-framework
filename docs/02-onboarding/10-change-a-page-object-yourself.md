# Stage 10: change a page object yourself

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 45 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart LR
  C["git status"] --> E["Edit"] --> K["npm run check"] --> T["npm run test:public"] --> F["npm run test:faults"] --> U["git restore"]
```

**In short:** you make a small change that must not change behaviour: you give two repeated steps one name. Then the checks tell you whether you did it safely.

## Goal

Add one action to a page object, use it in a test, and prove nothing got weaker.

## Why this matters to a tester

Small changes in page objects are the most common maintenance work. The same safety routine applies when an agent makes the change.

## Steps

1. Check that your files are clean.

   ```bash
   git status --short
   ```

   **Expected:** no line for `login.page.ts` or `login.public.spec.ts`.

2. In [`login.page.ts`](../../src/apps/saucedemo/pages/login.page.ts), add this action above `async submit()`.

   ```ts
     async submitWithoutPassword(username: string): Promise<void> {
       await this.username.fill(username);
       await this.loginButton.click();
     }
   ```

   `username: string` means: the action needs one piece of text.

3. In [`login.public.spec.ts`](../../tests/saucedemo/login.public.spec.ts), test "a password is required", replace these two lines:

   ```ts
         await loginPage.username.fill('any_user');
         await loginPage.submit();
   ```

   with this one:

   ```ts
         await loginPage.submitWithoutPassword('any_user');
   ```

4. Check the code without running the application.

   ```bash
   npm run check
   ```

   **Expected:** ends with `Knowledge check passed.`

5. Run the tests.

   ```bash
   npm run test:public
   ```

   **Expected:** `6 passed`.

6. Prove the tests can still fail.

   ```bash
   npm run test:faults
   ```

   **Expected:** `Fault check passed.` Every row says `all failed, as they must`.

## Exercises

Do these while your change is still there.

1. Make a spelling mistake: in the test write `submitWithoutPasword`. Run the checks. Correct it afterwards.

<details><summary>Solution</summary>

```bash
npm run check
```

**Expected:**

```text
tests/saucedemo/login.public.spec.ts(39,23): error TS2551: Property 'submitWithoutPasword' does not exist on type 'LoginPage'. Did you mean 'submitWithoutPassword'?
```

This is the **type check**. It gives the file, line 39, column 23, and often the fix.
</details>

2. Put a check in the page object: add `expect` to the import line from `@playwright/test` (`import { expect, type Locator, type Page }`) and add `await expect(this.error).toBeVisible();` after the click in `submit()`. Run the checks. Why is this forbidden? Remove it afterwards.

<details><summary>Solution</summary>

```bash
npm run check
```

**Expected:** `Assertions belong in tests, not page objects`. A test must show what it checks. A hidden check also stops the same action from being used where no message should appear.
</details>

3. Undo everything.

<details><summary>Solution</summary>

```bash
git restore src/apps/saucedemo/pages/login.page.ts tests/saucedemo/login.public.spec.ts
```

```bash
git status --short
```

**Expected:** no line for these two files.
</details>

To keep a change like this in real work, do not restore it. Make a branch, commit, and open a pull request.

## Quiz

1. Which three commands did you use to prove the change is safe?
2. Why run the fault check when all tests already pass?
3. What does `git restore` delete?

<details><summary>Answers</summary>

1. `npm run check`, `npm run test:public`, `npm run test:faults`.
2. A change can make a test pass for the wrong reason.
3. All uncommitted changes in the named files.
</details>

## Ask your agent

```text
I added an action to login.page.ts. Review my change against docs/04-best-practices/page-objects.md. Explain any problem, do not fix it for me.
```

```text
Teach me one more small, safe change in this repository. Show me how to verify it and how to undo it.
```

You finished the path. Try the [practical assessment](../08-train-the-trainer/assessment.md).

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [page objects](../04-best-practices/page-objects.md).
