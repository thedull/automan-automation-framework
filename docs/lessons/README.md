# Lessons

> **Status:** `Working`. Updated at the end of each phase.
> **Audience:** Everyone

```mermaid
flowchart LR
  P["Problem met"] --> L["Lesson written here"]
  L --> K{"General or app-only?"}
  K -->|"general"| S["Becomes shell: lint rule, gate, tool, skill or template"]
  K -->|"app-only"| A["Stays in that app's pack or notes"]
  S --> N["Next application starts with it built in"]
```

**In short:** a lesson that stays as prose is forgotten. Each general lesson below was turned into something the shell enforces, so the next application gets it for free. If one stays as prose, the table says why.

## Register

| # | What happened | Kind | Turned into |
|---|---|---|---|
| 1 | Playwright writes typed values into step titles (`Fill "value"`), so a password would appear in reports and CI logs even with tracing off. | general | `fillSecret` in `src/core/pages/secret-input.ts`; `npm run scan:artifacts` blocks any upload that contains a secret value |
| 2 | GitHub refused to run a workflow that passed the whole secrets context to a step, marking it as possibly malicious. | general | One `TEST_ENV` secret read by `tools/ci-env.ts`; runbook `05-runbooks/workflow-blocked-by-github.md` |
| 3 | A test asserting only the error's text passed while the error was invisible to the user. | general | Fault-check gate (`npm run test:faults`): every test must fail when its behavior is broken |
| 4 | The practice app prints its demo password on the sign-in page, which would be copied into recorded evidence. | general | `redactTestIds` in the app profile; password values are always redacted from evidence |
| 5 | Tools that open their own browser ignored the app's test-id attribute, so `getByTestId` silently found nothing. | general | `openState` in `tools/lib/states.ts` sets it from the profile |
| 6 | The lint tooling does not support TypeScript 7 yet. | general | TypeScript pinned to 6.0; decision 0014 |
| 7 | Playwright's blob reporter empties its folder on every run, so two test steps in CI lost the first step's results. | general | CI runs the tests in one command |
| 8 | When both the test id and the label of an element change, similarity alone cannot recognise it. | general | Repair "by elimination" in `tools/lib/heal-engine.ts`, marked low confidence for review (tightened by lesson 14) |
| 9 | Handbook pages written while the code was still moving became wrong within the hour. | general | `npm run docs:check` for links and diagrams; diagrams of the app generated from data by `npm run diagrams`; a refresh pass at the end of each phase |
| 10 | A research prototype (Magentic-UI) broke against a newer release of one of its dependencies. | general | Pin by release date, recorded in `local-vision-agents-trial.md`. Stays prose until the trial is scripted. |
| 11 | An agent's first design read every repository secret in CI to stay app-neutral. Portability must not weaken security. | general | Decision 0016 |
| 12 | The practice app's session is a plain cookie holding the user name. | app-only | Used as the fault `shop-open-to-signed-out-visitors` |
| 13 | The practice app calls a font host and an error-reporting host. Blocking both changed nothing visible. | app-only | Left blocked by the host allow-list |
| 14 | A healer proof that passed on 4 locators of one simple page did not hold on richer pages: at 30 locators it repaired 49%, made 34 wrong repairs and "repaired" 20 of 60 real bugs away (noted during development; that report is not kept). A similar neighbour is not the lost element. | general | Shell: per-state baselines in `fingerprints.json` (`tools/lib/fingerprint.ts`), content repair and stricter elimination (`tools/lib/heal-engine.ts`), proof reports unlocatable cases separately (`tools/heal.ts`). Amendment to decision 0009 |
| 15 | Saved sessions expire. The practice app's session lasts 10 minutes, so tools that reuse it failed later in the day. | general | Shell: optional `sessionMaxAgeMinutes` in `src/core/app-profile.ts`; `tools/lib/states.ts` signs in again when the file is older. The value (8) is app-only |
| 16 | Client-side navigation fires no load event: 3 of the 22 states were first captured halfway through a page change. | general | Shell: `settle` in `tools/lib/states.ts` waits until two reads of the address and accessibility tree agree |
| 17 | The practice app prints its shared password on the sign-in page, so a failed test there puts it in Playwright's error file and the artifact scan deletes the evidence. | app-only | Nothing changed: the scan is behaving correctly. Recorded in [known issues](known-issues.md) |
| 18 | Playwright's page snapshot on failure includes password field values. | general | App pack only so far: `LoginPage.signIn` empties the field after the click. Stays partly prose: not yet in the shell |
| 19 | The first pipeline run (US-005) had no planner or generator agent: their tool server in `.mcp.json` is used only after each person approves it once, and only by sessions started after that. Nothing said so until the planner stopped. | general | Shell: `npm run doctor` reports the tool server's state; the `automate` skill checks for the tools before it starts. Page: [Give the agents their browser](../01-setup/06-agent-tools.md) |

## Other notes

- [Known issues: open problems and workarounds](known-issues.md)
- [Trial: Fara and Magentic-UI on one laptop](local-vision-agents-trial.md)
