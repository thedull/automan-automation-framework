# Handbook

> **Status:** `Working` (index of the handbook; each page states its own status)
> **Audience:** Everyone

```mermaid
flowchart LR
  S["Start here"] --> U["Setup"] --> O["Onboarding"] --> W["Stages and best practices"] --> R["Runbooks"]
  W --> P["Pipelines and porting"]
```

Written for a person, an agent, or both working together. [`_template.md`](_template.md) gives the page shape: status line, diagram, summary, purpose, prerequisites, exact steps with expected output, check, failure table, done. Start at the [map of the system](00-start-here/README.md).

| Folder | Contents |
|---|---|
| [00-start-here](00-start-here/README.md) | Map, [glossary](00-start-here/glossary.md), [cheat sheet](00-start-here/cheat-sheet.md), [run report](00-start-here/overnight-report.md) |
| [01-setup](01-setup/README.md) | Clean machine to first green test |
| [02-onboarding](02-onboarding/README.md) | Staged learning path with exercises |
| [03-stages](03-stages/README.md) | Each pipeline stage: input, output, owner, gate |
| [04-best-practices](04-best-practices/README.md) | Rules with good and bad examples |
| [05-runbooks](05-runbooks/README.md) | What to do when something breaks |
| [06-pipelines](06-pipelines/README.md) | [CI today](06-pipelines/ci-today.md), [when to run what](06-pipelines/when-to-run-what.md), [joining an existing build](06-pipelines/joining-an-existing-build.md), [rollout](06-pipelines/rollout.md) |
| [07-porting](07-porting/README.md) | Putting the shell on another application |
| [08-train-the-trainer](08-train-the-trainer/README.md) | Material for teaching other QEs |
| [decisions](decisions/README.md) | One record per decision |
| [cost](cost/README.md) | [Cost model](cost/cost-model.md) and [AWS target setup](cost/aws-to-be.md) |
| [generated](generated/saucedemo/app-tree.md) | Made by `npm run diagrams`, do not edit: application tree and [ontology](generated/saucedemo/ontology.md) |
| [lessons](lessons/README.md) | What we learned, what it turned into, and [known issues](lessons/known-issues.md) |
