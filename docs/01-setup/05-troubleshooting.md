# Troubleshooting: from the message to the fix

> **Status:** `Working`
> **Audience:** Everyone
> **Time:** about 5 minutes per problem

```mermaid
flowchart TD
  F["Something is red"] --> Q{"Where does it stop?"}
  Q -->|"npm run check"| C["Type, lint, shell or knowledge check: read the file and line"]
  Q -->|"before any test starts"| S["Setup of the machine or the app name"]
  Q -->|"sign-in (setup project)"| A["Credentials"]
  Q -->|"a test"| T["Open the report"]
```

**In short:** read the first error message, not the last line. Find it in the tables below.

## Purpose

Fix common problems. Most messages here were produced by running the repository; the rest come from reading its code and are marked "(from code)".

## Prerequisites

- [Clone and install](02-clone-and-install.md).

## Steps

1. Run the command again and copy the first error message.

   ```bash
   npm run check
   ```

   **Expected:** either success, or a message with a file name and line number.

2. For a failed test, open the report.

   ```bash
   npm run report
   ```

   **Expected:** `Serving HTML report at http://localhost:9323. Press Ctrl+C to quit.`

3. Find the message below.

## Check

Run the failing command again. It passes.

## If it fails

### Machine and setup

| Symptom | Cause | Fix |
|---|---|---|
| `browserType.launch: Executable doesn't exist at ...` with a box saying to run `npx playwright install` | The browser is not downloaded, or Playwright was updated | `npx playwright install chromium` |
| `This project needs Node.js 22.18 or newer. You have X.` | Node is too old. `npm run doctor`, `check`, `test`, `test:public`, `gates` and `explore` test this first and stop with this message | `nvm install` (it reads `.nvmrc`), then `nvm use`. Confirm with `node --version` |
| `TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".ts" for .../tools/...` | The same cause, seen as a raw error: from a command without that first test (for example `npm run trace`, or `node tools/...` run directly), or in an older copy of this repository. It can also mean type stripping is off | `nvm install`, then `nvm use` |
| You are not sure what is missing | | Run `npm run doctor`; each `[FAIL]` line names its fix. With an old Node, it now says so clearly instead of crashing |
| `npm run doctor` says `Agent tool server "playwright-test": waiting for your approval`, or an agent says it has no browser tools | The tool server in `.mcp.json` was never approved, or the session is older than the approval | [Give the agents their browser](06-agent-tools.md) |
| `No app pack "name": .../src/apps/name/app.profile.ts not found` | `APP` or `automan.config.json` names an app that does not exist | Unset `APP`, or use `saucedemo` |

### Credentials and sign-in

| Symptom | Cause | Fix |
|---|---|---|
| `Missing environment variable(s) SAUCE_USERNAME, SAUCE_PASSWORD for user "standard". Create ~/.config/automan/.env from .env.example (see docs/01-setup).` | No credentials found | [Credentials](03-credentials.md) |
| The same for another user type, naming only `SAUCE_PASSWORD` | Those user types get their name from the app profile, so only the password is missing | [Credentials](03-credentials.md) |
| `Incomplete credentials for "name"` (from code) | A value is empty, or the profile has no user name for that user | Check names and lengths as in [Credentials](03-credentials.md) |
| Credentials are in your home file but still "missing" or wrong | A `.env` in the repository folder, or a variable in your terminal, wins | Remove that `.env`, or `unset` the variable |
| Signed-in tools land on the sign-in page after some minutes | The saved session expired (10 minutes for the practice app) | [Session runbook](../05-runbooks/expired-or-missing-session.md) |
| `expect(page).toHaveURL(expected) failed` in `auth.setup.ts` | Sign-in was refused (wrong value, for example a trailing space) or the app is slow | Check the file; open the report. Do not share it |

### Checks (lint and shell check)

| Message | Meaning | Fix |
|---|---|---|
| `No locators in tests. Add the element to a page object and use it from there` | `page.locator` or `getBy...` in a test | [Locators](../04-best-practices/locators.md), [Page objects](../04-best-practices/page-objects.md) |
| `'@playwright/test' import is restricted from being used. Import test and expect from the app's fixtures` | Wrong import in a test | [Fixtures](../04-best-practices/fixtures.md) |
| `Unexpected use of page.waitForTimeout()` or `No fixed waits` | A fixed wait | [Assertions and waiting](../04-best-practices/assertions-and-waiting.md) |
| `Assertions belong in tests, not page objects` | `expect` in a page object | [Page objects](../04-best-practices/page-objects.md) |
| `Unexpected focused test` / `Unexpected use of the .skip() annotation` | `test.only` or `test.skip` was left in | Remove it |
| `Test has no assertions` | A test that checks nothing | Add an `expect` |
| `src/core must not import app packs` | The shell imported an app | Move the fact into `app.profile.ts` |
| `Knowledge check failed: N error(s)` (from code) | A file in `knowledge/` does not match its schema or evidence | Read the `error:` lines above it |
| `Drift in N file(s):` from `npm run knowledge:drift` (from code) | The live app differs from the recorded evidence | If intended, run `npm run explore` and review the changes |
| `Shell check failed: N app-specific reference(s) in the shell.` (from code) | A shell file names an app, even in a comment | Move it into the app pack |

### In CI (GitHub Actions)

| Symptom | Cause | Fix |
|---|---|---|
| Warning `Signed-in tests will not run` (from `tools/ci-env.ts`) | The `TEST_ENV` secret is missing or incomplete. Forks do not receive secrets | [Credentials](03-credentials.md) step 6 |
| Passes locally, fails in CI | CI uses 2 workers, 1 retry and Linux | Download the `playwright-report` artifact and read it |

## Done when

- The command that failed now passes, or you have the exact message ready to ask for help (without any credential in it).
