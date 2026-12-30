# Cheat sheet: the commands you can use today

> **Status:** `Working` (commands not tried are marked)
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
| `npm run doctor` | Is this machine ready? |
| `npm run check` | Type check, lint, shell check and knowledge check |
| `npm run typecheck` | Type check only |
| `npm run lint` | Lint only |
| `npm run shell:check` | Fail if the shell names an application (whole names only) |
| `npm run knowledge:check` | Check the knowledge files against the recorded evidence |
| `npm run explore` | Record the app's pages again (changes files under `knowledge/`) |
| `npm run knowledge:drift` | Compare the live app with the recorded evidence |
| `npm run test:public` | Tests that need no sign-in and no credentials |
| `npm test` | All projects, including sign-in: 34 tests (needs [credentials](../01-setup/03-credentials.md)) |
| `npx playwright test --project=setup` | Sign in again; the practice session lasts 10 minutes |
| `npm run report` | Open the last HTML report |

## Gates, evidence and repair

| Command | What it is for |
|---|---|
| `npm run gates -- --story US-001` | All eight gates and the report `.automan/evidence.md` |
| `npm run trace` | Do all criteria have a scenario and a test? |
| `npm run test:faults` | Do the tests fail when the behaviour is broken? |
| `npm run scan:artifacts` | Look for password values in reports and traces |
| `npm run heal` | Check every locator and propose repairs |
| `npm run heal -- --apply` | Write the proposed repairs into the page objects |
| `npm run heal:record` | Record locator fingerprints again (only while locators work) |
| `npm run test:heal` | Test the healer itself |
| `npm run automate -- US-001 --dry-run` | Check that a story may be automated (the full run is `Planned`) |
| `npm run new-app -- <name>` | Create a new app pack (tried with a throwaway pack) |
| `npm run diagrams` | Redraw `docs/generated/` from the knowledge files |
| `npm run docs:check` | Check handbook links and diagrams, and that the generated files are current |

## Useful options

| Command | What it is for |
|---|---|
| `npx playwright test --list` | List tests without running them |
| `npm run test:public -- --headed` | Watch the browser while tests run |
| `npx playwright test --ui` | Interactive mode to step through tests |
| `FAULT=sign-in-error-hidden npm run test:public` | Run the tests with one deliberate defect |
| `npx playwright test --project=public --trace=on` | Record a trace for each test |
| `ALL_BROWSERS=1 npm test` | Add Firefox and WebKit (install those browsers first) |
| `APP=<app> npm test` | Run another app pack (only `saucedemo` exists today) |

## Where results appear

| Place | Content |
|---|---|
| Terminal | Pass or fail for each test |
| `playwright-report/` | HTML report of the last local run |
| `test-results/` | Files for failed tests, such as `error-context.md` and screenshots |
| `playwright/.auth/` | Saved sign-in sessions (secret, ignored by git) |
| `.automan/` | Gate results: `evidence.md`, `trace.md`, `faults.md`, `heal-report.md`, `heal-proof.md`; all app packs share this folder |
| GitHub, Actions tab | CI runs; the `playwright-report` artifact is kept 14 days |

**Careful:** reports and failure files from signed-in runs can contain typed values. Read [this risk](../04-best-practices/sign-in.md#known-risk-the-password-can-reach-the-report) before you share them.

## Not finished

The full story-to-pull-request run (`npm run automate` without `--dry-run`) has not completed a story. A blind review tool and a cost command do not exist. See [known issues](../lessons/known-issues.md).
