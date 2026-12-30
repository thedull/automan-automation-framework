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
- **Open risk, to verify:** tracing is off, but Playwright reports list each action and may include typed text. CI uploads the HTML report. Check this before any real password is used.

## How we will know it was wrong

- A password or session appears in a report, trace or commit.
- Tests fail because they share one session and change each other's data.
