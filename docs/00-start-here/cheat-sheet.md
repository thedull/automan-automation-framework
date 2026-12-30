# Cheat sheet: the commands you can use today

> **Status:** `Working` (planned commands are listed separately)
> **Audience:** Everyone
> **Time:** about 2 minutes

```mermaid
flowchart LR
  A["Change something"] --> B["npm run check"] --> C["npm run test:public"] --> D["npm test"] --> E["npm run report"]
```

**In short:** run all commands from the repository folder. Check first, then test, then read the report.

## Everyday commands

| Command | What it is for |
|---|---|
| `npm ci` | Install the exact package versions (after cloning or pulling) |
| `npx playwright install chromium` | Download the browser the tests use |
| `npm run check` | Type check, lint, shell check and knowledge check |
| `npm run typecheck` | Type check only |
| `npm run lint` | Lint only |
| `npm run shell:check` | Fail if the shell names an application |
| `npm run knowledge:check` | Check the knowledge files against the recorded evidence |
| `npm run explore` | Record the app's pages again (changes files under `knowledge/`) |
| `npm run knowledge:drift` | Compare the live app with the recorded evidence |
| `npm run test:public` | Tests that need no sign-in and no credentials |
| `npm test` | All projects, including sign-in (needs [credentials](../01-setup/03-credentials.md)) |
| `npm run report` | Open the last HTML report |

## Useful options

| Command | What it is for |
|---|---|
| `npx playwright test --list` | List tests without running them |
| `npm run test:public -- --headed` | Watch the browser while tests run |
| `npx playwright test --ui` | Interactive mode to step through tests |
| `ALL_BROWSERS=1 npm test` | Add Firefox and WebKit (install those browsers first) |
| `APP=<app> npm test` | Run another app pack (only `saucedemo` exists today) |

## Where results appear

| Place | Content |
|---|---|
| Terminal | Pass or fail for each test |
| `playwright-report/` | HTML report of the last local run |
| `test-results/` | Files for failed tests, such as `error-context.md` and screenshots |
| `playwright/.auth/` | Saved sign-in sessions (secret, ignored by git) |
| GitHub, Actions tab | CI runs; the `playwright-report` artifact is kept 14 days |

**Careful:** reports and failure files can contain the typed password. Read [this risk](../04-best-practices/sign-in.md#known-risk-the-password-can-reach-the-report) before you share them.

## Planned, do not expect them to work

`npm run doctor` (listed in `package.json`, but its file is missing), and the story-to-pull-request, healing and porting commands.
