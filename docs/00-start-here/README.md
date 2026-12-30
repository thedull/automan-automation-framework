# Map of the system: what exists, who does what, what to read

> **Status:** `Working` for the checks, the tests (public and signed-in), the tools and the gates. The agent pipeline from story to pull request is `Planned`: it has not been run on a story. See the status table below.
> **Audience:** Everyone
> **Time:** about 5 minutes

```mermaid
flowchart TB
  QE["QE: writes and approves test cases"]
  Agent["AI agent: helps write the automation"]
  Gate["Gates: automatic checks"]

  subgraph pack["App pack: one per application"]
    Profile["app.profile.ts"]
    Pages["page objects"]
    AppFx["app fixtures"]
    Specs["tests"]
  end

  subgraph shell["Shell: reused for every application"]
    Core["base fixtures, base page, host guard, sign-in data loading"]
    Config["playwright.config.ts and lint rules"]
  end

  App["Application under test"]

  QE -->|"story and criteria"| Agent
  Agent -->|"writes code"| pack
  pack -->|"builds on"| shell
  Specs -->|"drive the browser"| App
  pack --> Gate
  Gate -->|"results"| QE
```

**In short:** the **shell** is the reusable part. An **app pack** holds everything about one application. The QE owns the test cases, an agent helps with the code, and gates (automatic checks) decide if the code is acceptable. Words you do not know are in the [glossary](glossary.md).

## Shell and app pack

| | Shell | App pack |
|---|---|---|
| Purpose | Works for any web application | Facts and code for one application |
| Where | `src/core/`, `tools/`, `.github/`, `playwright.config.ts`, `eslint.config.mjs` | `src/apps/<app>/`, `tests/<app>/`, `knowledge/<app>/`, `stories/<app>/`, `specs/<app>/` (no plan files yet) |
| Rule | Must never name an application. `npm run shell:check` fails if it does. | Imports from the shell. The shell never imports from it. |

The practice app pack is `saucedemo`, for the public demo shop Sauce Demo. `automan.config.json` selects the default app. The `APP` environment variable overrides it.

## Who does what

| Who | Today | Planned |
|---|---|---|
| QE | Writes and approves stories, runs tests and gates, reads evidence | Judges agent pull requests from evidence |
| Agent (AI coding assistant) | Helps when you ask it in your own session | Runs the whole story-to-pull-request pipeline |
| Gate | Eight gates in `npm run gates`: static checks, tests, stability, traceability, fault check, protected assertions, locators, no secrets | Blind review |

## Reading path per role

| Role | Read in this order |
|---|---|
| QE (manual tester, new to automation) | [Glossary](glossary.md) → [Set up your machine](../01-setup/01-machine.md) → [Clone and install](../01-setup/02-clone-and-install.md) → [First green test](../01-setup/04-first-green-test.md) → [Learning path](../02-onboarding/README.md) |
| Trainer | [Learning path](../02-onboarding/README.md) → [Train the trainer](../08-train-the-trainer/README.md) |
| Developer | [Setup](../01-setup/01-machine.md) → [Locators](../04-best-practices/locators.md) → [Page objects](../04-best-practices/page-objects.md) → [Fixtures](../04-best-practices/fixtures.md) → [Sign-in](../04-best-practices/sign-in.md) |
| Agent | [Best practices](../04-best-practices/README.md) → `eslint.config.mjs` → `src/core/` → the app pack → [Cheat sheet](cheat-sheet.md) |
| Lead | This page → [Reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md) → [Decisions](../decisions/README.md) → [CI today](../06-pipelines/ci-today.md) → [Cost model](../cost/cost-model.md) |

**No credentials yet?** Follow the QE path as written: skip [Credentials](../01-setup/03-credentials.md), and in the first green test run only the public tests (steps 1 to 3).

## Status of each part

`Working` means it has been run. `Built, not verified` means the code exists but was not run. `Planned` means it does not exist yet or has never been used for its purpose.

| Part | Status | Notes |
|---|---|---|
| Static checks (`npm run check`) | Working | |
| Public tests (no sign-in) | Working | 5 tests for story US-001 and 1 seed test |
| Signed-in tests | Working | 22 tests for US-001 to US-004 and 1 seed test; 5 sign-ins run first. They need credentials |
| HTML report (`npm run report`) | Working | |
| Machine check (`npm run doctor`) | Working | |
| Host guard and fault injection | Working | The guard runs in every test; a fault is on only when `FAULT` is set |
| Traceability, fault check, gates and evidence report | Working | Without a saved session they cover public tests only |
| Locator check and healing (`npm run heal`, `npm run test:heal`) | Working | 30 locators; the proof repairs 83% of locatable changes with 0 wrong repairs |
| Explorer, knowledge files, drift check, `npm run diagrams` | Working | 31 states; 10 pages in the application tree; rules BR-001 to BR-019, two assumed |
| Visual review, `npm run visual:review` | Working, advisory | A local vision model reviewed all 31 states in 8 minutes. Rule hints useful, element hints noisy. Not a gate |
| Free discovery, `npm run discover` | Working | Uses the app on its own and reports what the map lacks. Three identical runs on the practice app. Not yet run on a second app |
| Handbook check (`npm run docs:check`) | Working | |
| Stories US-001 to US-005 and their `.feature` files | Working | All `provisional`. 30 criteria; the 3 of US-005 are pending, held for the first pipeline run |
| Sign-in setup, saved sessions, seed test | Working | The practice session lasts 10 minutes; tools sign in again after 8 |
| `signedInAs` fixture | Built, not verified | No test uses it |
| Signed-in pages (catalogue, cart, checkout) | Working | Explored and automated. Sign-out is explored, not automated |
| CI workflow (`.github/workflows/ci.yml`) | Working | Three jobs; see the [run report](overnight-report.md). A run of the current quality gates steps was not observed by this page |
| Story-to-pull-request pipeline (`npm run automate`, `automate` skill) | Planned | Both exist; only the dry run was tried, no story has been run |
| Blind review gate, cost report command | Planned | |
| Creating a new app pack (`npm run new-app`) | Working | Tried with a throwaway pack, not with a second real application; see [porting](../07-porting/README.md) |

## All parts of the handbook

| Part | Start at |
|---|---|
| Handbook index | [docs/README.md](../README.md) |
| Start here | This page, [glossary](glossary.md), [cheat sheet](cheat-sheet.md), [run report](overnight-report.md) |
| Setup | [Machine](../01-setup/01-machine.md), then the numbered pages to [troubleshooting](../01-setup/05-troubleshooting.md) |
| Onboarding | [Learning path](../02-onboarding/README.md) |
| Stages | [Stages](../03-stages/README.md) |
| Best practices | [Best practices](../04-best-practices/README.md) |
| Runbooks | [Runbooks](../05-runbooks/README.md) |
| Pipelines | [CI today](../06-pipelines/ci-today.md), [when to run what](../06-pipelines/when-to-run-what.md), [join a build](../06-pipelines/joining-an-existing-build.md), [rollout](../06-pipelines/rollout.md) |
| Porting | [Porting](../07-porting/README.md) |
| Train the trainer | [Train the trainer](../08-train-the-trainer/README.md) |
| Decisions | [Decisions](../decisions/README.md) |
| Cost | [Cost model](../cost/cost-model.md), [AWS target setup](../cost/aws-to-be.md) |
| Lessons | [Lessons](../lessons/README.md), [known issues](../lessons/known-issues.md) |
| Generated | [Application tree](../generated/saucedemo/app-tree.md), [ontology](../generated/saucedemo/ontology.md) |
