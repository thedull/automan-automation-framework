# Working in this repository

An agentic Playwright test automation **shell** with per-application **app packs**. Read `docs/00-start-here/README.md` first.

## Layout

- Shell (generic, never names an app): `src/core`, `tools`, `.github`, `.claude/skills`
- App pack (one per application): `src/apps/<app>`, `knowledge/<app>`, `stories/<app>`, `specs/<app>`, `tests/<app>`
- Active app: `automan.config.json`, or the `APP` environment variable

## Commands

| Command | Purpose |
|---|---|
| `npm run doctor` | Is this machine ready? |
| `npm run check` | Types, lint, shell boundary, knowledge files |
| `npm test` | All tests (signs in first) |
| `npm run test:public` | Tests that need no sign-in |
| `npm run gates -- --story US-NNN` | Every gate, plus the evidence report in `.automan/evidence.md` |
| `npm run explore` / `npm run knowledge:drift` | Record the app's states / compare them with the live app |
| `npm run discover` | Use the app freely and report what the map is missing |
| `VISION_MODEL=<name> npm run visual:review` | Optional: a local vision model looks at each state and suggests what the map and ontology lack |
| `npm run heal` / `npm run heal -- --apply` | Check locators / repair them in the page objects |
| `npm run trace` / `npm run test:faults` / `npm run test:heal` | Single gates |

## Rules

1. Locators and actions live in page objects. Assertions live in tests. Tests import `test` and `expect` from the app's fixtures.
2. Every test carries the tag of the acceptance criterion it proves: `@US-NNN-ACn`.
3. Never weaken a test to make it pass: no removed assertion, no skip, no added retry or fixed wait.
4. Never type, print, log or commit a credential. Use `fillSecret` for secret fields. Tests start from the saved session.
5. Only a person sets a story to `status: approved`, and only a person merges a pull request.
6. Nothing in the shell may name an application.
7. Say what you could not verify. A red, honest report is better than a forced green one.

Skills: `draft-story`, `automate`, `heal-locators`, `onboard-app`. Playwright's `planner`, `generator` and `healer` agents are in `.claude/agents` and are regenerated with `npx playwright init-agents --loop=claude` after each Playwright upgrade.
