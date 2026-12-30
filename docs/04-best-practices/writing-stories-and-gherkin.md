# Writing stories, criteria and Gherkin

> **Status:** `Working`. Stories live in `stories/<app>/`; `npm run trace` reads them and their `.feature` files. Gherkin does not run by itself. See [US-001](../../stories/saucedemo/US-001-sign-in.md).
> **Audience:** QE
> **Time:** about 10 minutes

```mermaid
flowchart LR
  S["Story: who, what, why"] --> C["Numbered acceptance criteria"] --> G["Given / When / Then scenarios"] --> T["Playwright test with test.step"]
```

**In short:** say what the user needs, list checkable criteria, then give one scenario per behaviour. Gherkin is the specification; the test is written in Playwright.

## Rules

1. Story: "As a ..., I want ..., so that ...".
2. Number every criterion (AC1, AC2). Each must be checkable by looking at the application.
3. Each scenario shows **one** behaviour and names its criterion.
4. `Given` is the starting state. `When` is one action. `Then` is what the user can observe.
5. Write **declaratively**: what the user wants, not which buttons to click.
6. Include refusals and edge cases, not only the happy path.
7. Use no real personal data or passwords in examples.

## Good (a generic shop)

> **US-012** As a shopper, I want to remove an item from my cart, so that I pay only for what I want.
>
> - AC1: Removing an item takes it out of the cart.
> - AC2: The total is updated after removing an item.
> - AC3: An empty cart cannot be checked out.

```gherkin
Scenario: Removing an item updates the total (AC1, AC2)
  Given my cart holds a mug for 8.00 and a shirt for 20.00
  When I remove the mug
  Then my cart holds only the shirt
  And the total is 20.00

Scenario: An empty cart cannot be checked out (AC3)
  Given my cart is empty
  When I try to check out
  Then checkout is refused
```

## Bad

```gherkin
Scenario: Cart
  Given I open the browser
  When I click the blue button at the top right
  And I click "x" next to the first row
  And I log out
  And I log in again
  Then it works correctly
```

Why bad: it describes clicks, mixes several behaviours, names no criterion, and "works correctly" cannot be checked.

## How a scenario maps to a test

Each test carries the tag of its criterion, `@US-NNN-ACn`, and repeats the Given, When, Then lines as `test.step` names. This is from `tests/saucedemo/login.public.spec.ts`:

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

In each `.feature` scenario the tag `@US-NNN-ACn` stands on the line above `Scenario:`.

**Related:** [stage: draft a story](../03-stages/02-draft-story.md), [stage: approve](../03-stages/03-approve.md), [lesson: write a story](../02-onboarding/04-write-a-story-and-gherkin.md).
