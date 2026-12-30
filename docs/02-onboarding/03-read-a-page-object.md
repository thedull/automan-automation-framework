# Stage 3: read a page object

> **Status:** `Working`
> **Audience:** QE
> **Time:** about 30 minutes (estimate)
> **Needs the credentials file:** No

```mermaid
flowchart LR
  T["Test: what to check"] --> P["Page object: how to find and use it"] --> W["Web page"]
```

**In short:** a **page object** is one file that knows how one page is built. Tests use its names. When the page changes, only this file changes.

## Goal

Read [`login.page.ts`](../../src/apps/saucedemo/pages/login.page.ts) and judge how each element is found.

## Why this matters to a tester

When a test fails with "not found", the cause is often the way the element is described, the **locator**. You can say whether that description matches what a user sees.

## The file

```ts
export class LoginPage extends BasePage {
  readonly path = '/';
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.getByTestId('error');
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await fillSecret(this.password, password);
    await this.loginButton.click();
    await this.forgetPassword();
  }

  // forgetPassword() empties the password field; see the file for its code.

  async submit(): Promise<void> {
    await this.loginButton.click();
  }
}
```

- `class LoginPage`: the description of the sign-in page. `extends BasePage` gives it `goto()`.
- `path = '/'`: the page address after the site name.
- The four names at the top are the elements a test may use.
- `signIn` and `submit` are **actions**, named for what a user does.
- `fillSecret` types a password without the value appearing in the report's step list.
- `forgetPassword` empties the password field after the click, so that a snapshot of a failed page does not hold it.
- There is no `expect` here. Checks belong in tests. A rule enforces this.

## How locators are chosen

```mermaid
flowchart TD
  Q{"Does the user see a role and a name?"} -- "yes" --> R["getByRole: textbox 'Username', button 'Login'"]
  Q -- "no" --> I{"Is there a test id?"}
  I -- "yes" --> T["getByTestId: 'error'"]
  I -- "no" --> D["Ask developers for one. CSS only as a last resort"]
```

A **role** says what an element is (button, textbox). The **name** is what a screen reader reads. A **test id** is a hidden label added for testing; here it is the `data-test` attribute. The error message has no fixed user-facing name, because its text changes, so it uses the test id. Full rules: [locators](../04-best-practices/locators.md).

A part that appears on several pages gets its own file, a **component**. For example, [`product-row.component.ts`](../../src/apps/saucedemo/components/product-row.component.ts) describes one product in the catalogue, the cart and the order overview. See [page objects](../04-best-practices/page-objects.md).

## Exercises

1. Why is `getByRole('button', { name: 'Login' })` better than a description such as "the third element inside the form"?

<details><summary>Solution</summary>

It matches what the user sees. A new layout does not break it. If the button's name changes, a user sees that change too, so the failure is worth attention.
</details>

2. Make a locator too wide. In `login.page.ts`, change `getByRole('textbox', { name: 'Username' })` to `getByRole('textbox')`. Run the public tests. Read the error. Undo.

<details><summary>Solution</summary>

```bash
npm run test:public
```

**Expected** (part of the output):

```text
Error: strict mode violation: getByRole('textbox') resolved to 2 elements:
```

Playwright refuses to guess which field you mean. This is good: a test that types into the wrong field would be worse. Undo:

```bash
git restore src/apps/saucedemo/pages/login.page.ts
```
</details>

3. In `login.public.spec.ts`, replace one `await loginPage.submit();` with `await page.getByRole('button', { name: 'Login' }).click();` (the test must have `page` in its brackets, as AC2 does). Run the checks. Undo.

<details><summary>Solution</summary>

```bash
npm run check
```

**Expected:** an error that says `No locators in tests. Add the element to a page object and use it from there`. The tool that finds this is called **lint**: it reads code and reports bad patterns without running it. Undo:

```bash
git restore tests/saucedemo/login.public.spec.ts
```
</details>

## Quiz

1. Where do locators live? Where do checks live?
2. What does "strict mode violation" mean?
3. When is a test id the right choice?

<details><summary>Answers</summary>

1. Locators in page objects, checks in tests.
2. The description matches more than one element, so Playwright stops.
3. When the element has no stable role and name that a user sees.
</details>

## Ask your agent

```text
Read src/apps/saucedemo/pages/login.page.ts and knowledge/saucedemo/app-tree.yaml. Which elements of the sign-in page have no locator in the page object? Do not change any file.
```

```text
Explain each locator in login.page.ts in words a manual tester understands, and say what kind of page change would break it.
```

Next: [Write a story and Gherkin](04-write-a-story-and-gherkin.md).

**Related:** [stage: page objects and tests](../03-stages/05-page-objects-and-tests.md), [page objects](../04-best-practices/page-objects.md), [locators](../04-best-practices/locators.md).
