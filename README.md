# Automan automation framework

An agentic Playwright and TypeScript test automation **shell** with per-application **app packs**. The shell is reused and never names an application. An app pack holds everything about one application. A person writes and approves the test cases, an AI agent helps with the code, and gates (automatic checks) decide whether the code is acceptable.

The practice application is [Sauce Demo](https://www.saucedemo.com/).

```mermaid
flowchart LR
  QE["QE: writes and approves stories"] --> Agent["AI agent: explores and writes tests"]
  Agent --> Pack["App pack"]
  Shell["Shell: fixtures, tools, gates"] --> Pack
  Pack --> Gates["Gates and evidence report"]
  Gates --> QE
```

## Status

| Part | State |
|---|---|
| Gates, traceability, fault check, locator healing, explorer, app scaffold, CI | Working |
| Practice app: sign-in, catalogue, cart and checkout (stories US-001 to US-004) | Automated: 34 tests including sign-in set-up and seeds |
| Sign-out (story US-005) | Explored, not automated: held for the first pipeline run |
| Healing proof | 83% of locatable interface changes repaired, 0 wrong, 0 planted bugs hidden (30 locators, one practice app) |
| Story-to-pull-request run (`automate` skill, `npm run automate`) | Planned: the code exists, no story has been run |

See [known issues](docs/lessons/known-issues.md) for open problems.

## Quick start

New here? Start with the [map of the system](docs/00-start-here/README.md).

Needs git and Node.js 22.18 or newer (`.nvmrc` names version 24; with nvm, run `nvm install` then `nvm use` inside the folder).

```bash
git clone https://github.com/thedull/automan-automation-framework.git
cd automan-automation-framework
npm ci
npx playwright install chromium
npm run check
npm run test:public
```

Signed-in tests need credentials in `~/.config/automan/.env`; see `.env.example` and [credentials](docs/01-setup/03-credentials.md).

## Commands

| Command | Purpose |
|---|---|
| `npm run doctor` | Is this machine ready? |
| `npm run check` | Types, lint, shell boundary, knowledge files |
| `npm test` | All tests (signs in first) |
| `npm run test:public` | Tests that need no sign-in |
| `npm run report` | Open the last HTML report |
| `npm run gates -- --story US-001` | Every gate, plus `.automan/evidence.md` |
| `npm run trace` / `npm run test:faults` / `npm run test:heal` | Traceability, fault check, healer proof |
| `npm run heal` / `npm run heal -- --apply` | Check locators / repair them in the page objects |
| `npm run heal:record` | Record locator fingerprints while the locators work |
| `npm run explore` / `npm run knowledge:drift` | Record the app's states / compare them with the live app |
| `npm run discover` | Use the app freely and report what the map is missing |
| `VISION_MODEL=<name> npm run visual:review` | Optional: a local vision model looks at each state and suggests what the map and ontology lack |
| `npm run diagrams` / `npm run docs:check` | Redraw generated pages / check links and diagrams |
| `npm run scan:artifacts` | Search reports and traces for password values |
| `npm run new-app -- <name>` | Create a new app pack |
| `npm run automate -- US-001 --dry-run` | Check that a story may be automated |

## Documentation

- [Handbook index](docs/README.md)
- [Map of the system](docs/00-start-here/README.md) and [cheat sheet](docs/00-start-here/cheat-sheet.md)
- [Setup](docs/01-setup/01-machine.md) and [learning path](docs/02-onboarding/README.md)
- [Stages](docs/03-stages/README.md), [best practices](docs/04-best-practices/README.md), [runbooks](docs/05-runbooks/README.md)
- [CI today](docs/06-pipelines/ci-today.md), [porting](docs/07-porting/README.md), [decisions](docs/decisions/README.md)
