# Stages: follow a story from idea to pull request

> **Status:** `Working` for the tools and gates. The end-to-end `automate` skill has not been run on a story yet (`Planned`).
> **Audience:** Everyone

```mermaid
flowchart TD
  E["1 Agent: explore and map the app"] --> D["2 QE with agent: draft the story"]
  D --> A{"3 QE: approve the story"}
  A -- "not yet" --> D
  A -- "approved" --> P["4 Agent: plan"]
  P --> W["5 Agent: page objects and tests"]
  W --> F["6 Agent: add faults"]
  F --> G{"7 Gate: eight automatic checks"}
  G -- "failed, up to 3 rounds" --> R["8 Agent: repair"]
  R --> G
  G -- "passed" --> B["9 Fresh agent: blind review"]
  B -- "findings" --> R
  B -- "no open finding" --> PR["10 Agent opens the pull request"]
  PR --> M{"QE: reads the evidence, merges or sends back"}
```

**In short:** the QE owns the test cases and the final decision. An **agent** (an AI coding assistant) does the automation. A **gate** (an automatic check that stops the work when it fails) sits between them. A **pull request** (PR) is a proposed change waiting for review.

| Stage | Input | Output | Owner | Gate | Command | Status |
|---|---|---|---|---|---|---|
| [1 Explore and map](01-explore-and-map.md) | Running app | `knowledge/<app>/` | Agent | Knowledge check, drift | `npm run explore`, `npm run discover` | `Working` (31 states on 10 pages; free discovery finds nothing the map lacks) |
| [2 Draft the story](02-draft-story.md) | Idea or manual test case | Story and `.feature` file | QE, agent helps | Traceability | `npm run trace` | `Working` (five provisional stories exist) |
| [3 Approve](03-approve.md) | Draft story | `status: approved` | QE only | `automate` refuses unapproved | `npm run automate -- US-NNN --dry-run` | `Working` |
| [4 Plan](04-plan.md) | Approved story | `specs/<app>/US-NNN.md` | Agent | None | agent step | `Planned` (no plan file yet) |
| [5 Page objects and tests](05-page-objects-and-tests.md) | Plan | `src/apps/<app>/`, `tests/<app>/` | Agent | Static checks | `npm run check` | Rules `Working`. Generation from a plan `Planned` |
| [6 Faults](06-faults.md) | Tests | `faults.ts` entries | Agent | Fault check | `npm run test:faults` | `Working` |
| [7 Gates](07-gates.md) | Branch with changes | `.automan/evidence.md` | Gate | Eight gates | `npm run gates -- --story US-NNN` | `Working` |
| [8 Repair](08-repair.md) | Failed gate | Changed page object | Agent | All gates again | `npm run heal` | Locator repair `Working`. AI repair `Planned` |
| [9 Blind review](09-blind-review.md) | Story and diff | Findings | Fresh agent | No open finding | agent step | `Planned` (no tool) |
| [10 Pull request](10-pull-request.md) | Passing gates | PR with evidence | Agent opens, QE merges | CI | `gh pr create` | `Planned` as a pipeline step |

To run stages 1 to 10 in one go, the repository has the [`automate` skill](../../.claude/skills/automate/SKILL.md) (a written procedure an agent follows) and `npm run automate -- US-NNN`. Neither has completed a story. Treat that path as `Planned` until it has.
