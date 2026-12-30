# 0001: Playwright with TypeScript

**Status:** Accepted. Built.

## Context

The team needs one tool to drive a browser and check results. The application that comes after the practice app is built with Angular and .NET. Agents (AI programs that write and run code) will write much of the test code.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Playwright with TypeScript | Built-in waiting, traces, parallel runs, agent tools. Same language family as Angular. | The .NET developers may know C# better. |
| Playwright with C# | Matches the .NET back end. | The plan relies on the TypeScript test runner features (fixtures, projects). |
| Cypress or Selenium | Widely known. | More setup work for the features we need. |

## Decision

Use Playwright Test with strict TypeScript. Versions are pinned exactly in [`package.json`](../../package.json) (`@playwright/test` 1.66.1). See also [0014](0014-typescript-6.md).

## Consequences

- Test code is TypeScript, checked by `npm run typecheck` and `npm run lint`.
- Upgrades are deliberate, one version at a time.

## How we will know it was wrong

- The people who must maintain tests cannot read TypeScript after onboarding.
- The real application needs something Playwright cannot drive.
