# 0006: Page objects hold locators and actions, tests hold assertions

**Status:** Accepted. Built.

## Context

Agents will generate many tests. Without a fixed rule, selectors spread through test files and repairs become hard. A **locator** describes how to find an element. A **page object** is a class that describes one page. An **assertion** is a check that can fail.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Locators in page objects, assertions in tests | One place to repair. The checked behaviour is visible in the test. | More files. |
| Assertions inside page objects | Shorter tests. | Hides what is checked; a repair can weaken a check. |
| Everything in the test | Fast to write. | Repeated selectors. |

## Decision

- Page objects and components hold locators and actions only.
- Locators are user-facing first (role, label, text), then test id.
- No locators and no fixed waits in tests. Assertions use Playwright's web-first form, which waits until the condition is true.

## Consequences

- [`eslint.config.mjs`](../../eslint.config.mjs) enforces this: no `locator` or `getBy...` calls in tests, no `expect` in page objects or components, no fixed waits.
- Tests import `test` and `expect` from the app's fixtures. Lint blocks direct imports from `@playwright/test` in tests.

## How we will know it was wrong

- People regularly disable these lint rules.
- Page objects grow so large that nobody can find anything.
