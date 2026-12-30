# 0005: A vision model (Fara) is a second explorer only

**Status:** Accepted. Tried once on a laptop, sign-in page only. The final go/no-go decision is still open.

## Context

**Fara** is a Microsoft model that operates a browser by looking at screenshots. It may find things the accessibility tree misses. We do not yet know if it adds enough value.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Fara as second explorer | Can show gaps. Can run on our own hardware. | Extra setup and cost. |
| Fara as main explorer | One vision-based flow. | No locators; results less repeatable. |
| No vision model | Simplest. | Visual gaps stay unseen. |

## Decision

Fara explores as a second, vision-only source. It never supplies locators. A trial compares coverage, errors, time and cost, and ends with a written go/no-go decision. See [AWS target setup](../cost/aws-to-be.md).

## Measured in the local trial

From the [trial report](../lessons/local-vision-agents-trial.md), a small sample on a 24 GB Apple Silicon laptop:

| Setup | Result | Time |
|---|---|---|
| `fara-cli` with Fara1.5-4B, 4-bit | Worked: 3 model calls | about 40 s |
| Magentic-UI, browser-only mode | Worked | under 1 minute |
| Magentic-UI with MagenticBrain and Fara | Did not work: the orchestrator never handed work to the browser agent | about 30 s |

Free memory fell to 18% with both models loaded. No signed-in or dense page has been tried, so coverage against the accessibility tree is not yet compared.

## Consequences

- The framework does not depend on Fara.
- Fara gives pixel clicks and a text answer, not locators, which confirms this decision.
- A vision agent needs its own host allow-list ([`guarded_fara.py`](../../tools/fara/guarded_fara.py)).
- Trials use compressed community versions of the model. A weak result counts against that setup, not against Fara itself.

## How we will know it was wrong

- The trial shows vision finds nothing important that the accessibility tree does not.
