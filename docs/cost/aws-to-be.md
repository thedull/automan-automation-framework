# AWS target setup: what we would run in the cloud and how to try it

> **Status:** `Planned` for AWS (nothing is built or running there). The first local step of the trial has run.
> **Audience:** Developer | Agent
> **Time:** not measured yet

```mermaid
flowchart LR
  subgraph CI["GitHub Actions or a developer machine"]
    CC["Claude Code"]
    X["Explorer (Magentic-UI)"]
  end
  subgraph AWS["AWS account (Planned)"]
    BR["Bedrock: Claude"]
    EP["SageMaker or EC2 GPU: Fara and MagenticBrain"]
    CB["AgentCore Browser"]
  end
  APP["Practice application only"]
  CC -- "short-lived sign-in, no stored keys" --> BR
  X --> EP
  X --> CB
  CB --> APP
```

**In short:** we would run Claude through Amazon Bedrock and the vision models on GPU machines that are shut down after each session. A trial on the practice app decides if this is worth it. The test framework does not depend on the outcome.

## Terms

- **Bedrock:** AWS service for using AI models.
- **SageMaker endpoint** and **EC2 GPU machine:** two ways to run our own copy of a model.
- **Magentic-UI:** Microsoft's tool that lets agents use a browser. **MagenticBrain** is the planning model used with it. **Fara** is the vision model that operates the browser.
- **Scale to zero:** the service runs no machines when nobody uses it.

## Findings so far

These come from reading published information in December 2026. **None has been proven by running it on AWS.**

| Piece | Finding | State |
|---|---|---|
| Fara1.5 | Bedrock custom model import does not list its Qwen3.5 architecture. Use SageMaker or an EC2 GPU machine. | Read, not proven |
| MagenticBrain | Based on Qwen3, which Bedrock import lists. SageMaker and EC2 also possible. | Read, not proven |
| Scale to zero | SageMaker supports it with a specific endpoint setup. Restarts take several minutes. | Read, not proven |
| Claude Code | Runs through Bedrock, also from GitHub Actions without stored keys. AWS states it does not share content with model providers. | Read, not proven |
| Claude data retention | Opus 5.6 needs a mode where AWS may keep data up to 30 days for review. Opus 5.5 is the documented choice for zero retention. | Read, not proven. Must be part of the [data boundary decision](../decisions/0012-data-boundary.md) |
| Cloud browser | Bedrock AgentCore Browser supports Playwright and can record sessions. | Read, not proven |

OpenRouter (a service that offers many models through one API) does not list Fara or MagenticBrain. This was checked against its model list when the plan was written.

## Measured locally

From the [trial report](../lessons/local-vision-agents-trial.md): one laptop (24 GB Apple Silicon), compressed community models, the public sign-in page only.

| Setup | Result | Time |
|---|---|---|
| `fara-cli` with Fara1.5-4B | Worked, 3 model calls | about 40 s (first call 15 s, then about 7 s) |
| Magentic-UI, browser-only | Worked | under 1 minute |
| Magentic-UI with both models | Failed: the orchestrator did not delegate | about 30 s |

Both models and the sandbox left 18% of memory free. These numbers say nothing about AWS speed or cost, or about dense pages.

## Still to verify

- SageMaker running a Qwen3.5 model.
- GPU quota (the limit AWS sets) for the account. Request it early.
- Network access to a private test environment.
- The data region.

## Purpose

Decide whether vision-based exploration adds enough over the accessibility tree.

## Prerequisites

- An AWS account with GPU quota.
- An OpenRouter key.
- Both stored by a person in local files. Never paste them into chat or commit them.
- Only the practice application is used.

## Steps

No AWS or OpenRouter scripts exist yet.

1. Run Magentic-UI on a local machine with compressed models. Done once; the two-model mode does not work yet.
2. Run the same pages through OpenRouter with a comparable vision model (UI-TARS or Qwen3.5, the family Fara builds on). This shows the workflow, not Fara's quality.
3. Run real Fara and MagenticBrain on AWS. Shut everything down after each session.
4. Compare coverage, errors, time and cost.
5. Write the go/no-go decision as a new record in [decisions](../decisions/README.md).

## Spending cap

**$25 in total for the AWS trial**, about 3.5 hours at the SageMaker rate in the [cost model](cost-model.md). No automatic stop exists for this cap (Planned). A person must watch the spend and set an AWS budget alert first. A budget alert warns; it does not stop machines.

## Check

After each session, the AWS console shows no running endpoints or GPU machines.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Machine cannot be started | GPU quota too low | Request a quota increase |
| Model does not load | Architecture not supported by the service | Try the other option (SageMaker or EC2) |
| Spend nears $25 | Sessions too long, or a machine left on | Stop and delete resources, then review |

## Done when

- The three runs explored the same pages and are compared.
- The go/no-go decision is written.
- AWS resources are confirmed deleted.
