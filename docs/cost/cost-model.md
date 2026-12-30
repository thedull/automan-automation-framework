# Cost model: estimate what a story costs and when automation pays off

> **Status:** `Planned` (formulas and prices are ready; `npm run automate` can record cost, but no run has been recorded)
> **Audience:** Everyone

```mermaid
flowchart LR
  A["Cost to automate a story"] --> D["Break-even runs"]
  B["Manual cost per run"] --> D
  C["Automated cost per run"] --> D
  D --> E{"Will we run it more often than this?"}
  E -- "yes" --> F["Automation pays off"]
  E -- "no" --> G["Keep it manual"]
```

**In short:** automation costs more at the start and less on each run. Break-even is the number of runs where both are equal. All amounts in the examples are invented for illustration.

## Published prices

Dated **December 2026**. AWS prices are for US East. Check them again before using them.

| Item | Price |
|---|---|
| EC2 GPU machines for both models (g6e.2xlarge + g7e.2xlarge) | about $5.61/hour; about $4,100/month if left on |
| SageMaker, same machines | about $7.01/hour; about $5,100/month if left on |
| Hugging Face endpoints, same roles (reference only) | about $4.55/hour |
| OpenRouter stand-in (UI-TARS / Qwen3.5-27B) | $0.10 / $0.26 per million input tokens |
| GitHub Actions | Free for public repositories; $0.006/minute private Linux |
| Claude Code | Anthropic's published average: $150 to $250 per developer per month |

Token prices above are for input only. Output is charged too. A **token** is a small piece of text that models count.

## Formula

```text
break-even runs = cost to automate / (manual cost per run - automated cost per run)
```

If the manual cost is not higher than the automated cost, there is no break-even.

## Worked example (EXAMPLE numbers, not measurements)

| EXAMPLE input | Value |
|---|---|
| Cost of one person-minute | $1.00 |
| Human minutes to automate one story (write, review) | 60, so $60.00 |
| AI model cost to automate one story | $4.00 |
| CI minutes while automating: 30 at $0.006 | $0.18 |
| Manual run of the story: 20 minutes | $20.00 |
| Automated run: 1 CI minute | $0.006 |
| Automated run: average 0.25 human minutes to read results | $0.25 |

1. Cost to automate = 60.00 + 4.00 + 0.18 = **$64.18**
2. Automated cost per run = 0.006 + 0.25 = **$0.256**
3. Saving per run = 20.00 - 0.256 = **$19.744**
4. Break-even = 64.18 / 19.744 = 3.25, so **4 runs**

This example leaves out upkeep (repairing tests when the application changes). The next table adds it.

## Three usage levels (EXAMPLE numbers)

Same unit costs as above. EXAMPLE upkeep: 6 human minutes per story in the suite per month ($6.00). "Runs" counts only runs that a person would otherwise do by hand. Extra automated runs give extra confidence, not extra saving.

| | Low | Medium | High |
|---|---|---|---|
| New stories per month | 2 | 8 | 20 |
| Stories in the suite | 10 | 50 | 150 |
| Runs per story per month | 2 | 4 | 8 |
| New automation ($64.18 each) | $128.36 | $513.44 | $1,283.60 |
| Running ($0.256 per story run) | $5.12 | $51.20 | $307.20 |
| Upkeep ($6.00 per story) | $60.00 | $300.00 | $900.00 |
| **Automated, per month** | **$193.48** | **$864.64** | **$2,490.80** |
| Manual, per month ($20.00 per story run) | $400.00 | $4,000.00 | $24,000.00 |
| **Difference** | **$206.52** | **$3,135.36** | **$21,509.20** |

If the team pays for Claude Code per developer each month, use that fee instead of the $4.00 per story. Do not count both. The one-time cost of building and learning the framework is not included.

## What gets recorded per story

[`automate.ts`](../../tools/automate.ts) writes `.automan/runs/<story>.run.json` with estimated AI cost, minutes and turns (model steps), and sets a spending cap (default 5 US dollars). The [`automate` skill](../../.claude/skills/automate/SKILL.md) is written to record start and end time, repair rounds and review findings in `.automan/runs/<story>.steps.json`. Neither has completed a story, so no time or cost per story has been measured. CI minutes, and human minutes are not collected by any tool yet (Planned).

| Record | Use |
|---|---|
| Estimated AI model cost | Cost to automate |
| CI minutes | Cost to automate and to run |
| Repair attempts | Upkeep |
| Human minutes | Cost to automate and upkeep |

We also need the **baseline**: today's hours per story and per full regression. It has not been collected yet. Without it there is no real saving figure.

## Spending limits

- `npm run automate` caps each run at 5 US dollars by default; `--budget` changes it.
- The AWS trial has a $25 cap, see [AWS target setup](aws-to-be.md).

## Caution

The practice application is small and simple. It will make the numbers look better than they are. A second application will give a more honest forecast.
