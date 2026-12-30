# 0007: Sign in with a setup project and saved sessions

**Status:** Accepted. Built.

## Context

Most tests need a signed-in user. Signing in through the screen in every test is slow and spreads passwords. A **setup project** is a group of steps Playwright runs before the tests. A **saved session** is a file with the browser cookies and storage.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Setup project, saved session per user | Fast; password used in one place. | Sessions can expire; the file is sensitive. |
| Sign in inside every test | Simple and independent. | Slow; passwords everywhere. |
| Sign in through an API | Fastest. | Depends on the application; not available for every app. |

## Decision

[`auth.setup.ts`](../../tests/saucedemo/auth.setup.ts) signs in once for each user type that can sign in and saves the session under `playwright/.auth/`. Passwords come from environment variables. Tracing and screenshots are off for this project.

## Consequences

- Session files are ignored by git.
- Tests named `*.public.spec.ts` run without credentials.
- **Confirmed and fixed:** Playwright puts typed values in step titles (`Fill "value"`), so a password would reach the HTML report and CI logs even with tracing off. [`fillSecret`](../../src/core/pages/secret-input.ts) now types the password without that step title.
- [`scan-artifacts.ts`](../../tools/scan-artifacts.ts) searches reports, results and traces for password values. On a hit it deletes the report folders and fails. CI runs it before uploading.
- Limits: traces record call arguments, including those of `fillSecret`, so keep tracing off where secrets are typed. User names are still typed with `fill` and can appear in reports. A real password has not been run through this yet.
- Update, 30 December 2026: the practice password has now been run through it. The practice session lasts 10 minutes, so the profile has `sessionMaxAgeMinutes` and tools sign in again. `LoginPage.signIn` empties the password field after the click.

## How we will know it was wrong

- A password or session appears in a report, trace or commit.
- Tests fail because they share one session and change each other's data.
