# Map of the system: what exists, who does what, what to read

> **Status:** `Working` for the foundation (static checks, public tests). Most of the pipeline is `Planned`. See the status table below.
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
| Where | `src/core/`, `tools/`, `.github/`, `playwright.config.ts`, `eslint.config.mjs` | `src/apps/<app>/`, `tests/<app>/` `knowledge/<app>/` (planned content: `stories/<app>/`, `specs/<app>/`) |
| Rule | Must never name an application. `npm run shell:check` fails if it does. | Imports from the shell. The shell never imports from it. |

The practice app pack is `saucedemo`, for the public demo shop Sauce Demo. `automan.config.json` selects the default app. The `APP` environment variable overrides it.

## Who does what

| Who | Today | Planned |
|---|---|---|
| QE | Writes test cases, runs tests, reads reports | Approves Gherkin, judges a pull request from evidence |
| Agent (AI coding assistant) | Helps when you ask it in your own session | Runs the whole story-to-pull-request pipeline |
| Gate | Type check, lint, shell check, knowledge check, tests | Stability, fault, protected assertion, traceability and blind review gates |

## Reading path per role

| Role | Read in this order |
|---|---|
| QE (manual tester, new to automation) | [Glossary](glossary.md) → [Set up your machine](../01-setup/01-machine.md) → [First green test](../01-setup/04-first-green-test.md) → [Stories and Gherkin](../04-best-practices/writing-stories-and-gherkin.md) → [Reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md) |
| Developer | [Setup](../01-setup/01-machine.md) → [Locators](../04-best-practices/locators.md) → [Page objects](../04-best-practices/page-objects.md) → [Fixtures](../04-best-practices/fixtures.md) → [Sign-in](../04-best-practices/sign-in.md) |
| Agent | [Best practices](../04-best-practices/README.md) → `eslint.config.mjs` → `src/core/` → the app pack → [Cheat sheet](cheat-sheet.md) |
| Lead | This page → [Reviewing a pull request](../04-best-practices/reviewing-a-pull-request.md) → [Decisions](../decisions/README.md) → [CI today](../06-pipelines/ci-today.md) → [Cost model](../cost/cost-model.md) |

## Status of each part

`Working` means it was run while this page was written. `Built, not verified` means the code exists but was not run. `Planned` means it does not exist yet.

| Part | Status | Notes |
|---|---|---|
| Type check, lint, shell check, knowledge check (`npm run check`) | Working | |
| Public tests (no sign-in), 3 tests | Working | `tests/saucedemo/login.public.spec.ts` |
| HTML report (`npm run report`) | Working | |
| Host guard (blocks other web sites) | Working | Runs automatically in every test |
| Sign-in setup (saves sessions) | Built, not verified | Needs credentials. See the [known risk](../04-best-practices/sign-in.md#known-risk-the-password-can-reach-the-report). |
| Signed-in tests | Planned | Only the sign-in setup exists. No test uses the saved session yet. |
| CI workflow (`.github/workflows/ci.yml`) | Built, not verified | Runs on pushes to `main`, pull requests and on demand |
| App pack `saucedemo` | Working, very small | Profile, login page object, fixtures |
| `npm run doctor` (machine check) | Planned | The script is listed in `package.json`, but `tools/doctor.ts` is missing |
| Knowledge files (`knowledge/saucedemo/`) and their check | Working | Covers the login page only |
| Explorer (`npm run explore`, `npm run knowledge:drift`) | Built, not verified | |
| Stories, `.feature` files, specs | Planned | The folders are empty |
| Story-to-pull-request pipeline, gates beyond the static checks | Planned | |
| Self-healing, cost report, porting command | Planned | |
