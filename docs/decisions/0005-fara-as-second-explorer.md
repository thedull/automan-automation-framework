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

## Update, 30 December 2026: the vision model as a reviewer of the map

The owner set the role: local inference does not write tests. It helps make the map and the ontology complete, by pointing at what a less experienced tester could leave out. [`tools/visual-review.ts`](../../tools/visual-review.ts) shows a screenshot of every recorded state to a model on the same machine and asks what a user can see and which rules the screen suggests. It refuses any model server that is not on this machine.

Measured on the practice app with Fara1.5-4B, 4-bit, through Ollama:

| Measure | Result |
|---|---|
| States reviewed | 31 of 31, signed-in pages included, with no password handled by the model |
| Time | 8 minutes 23 seconds in total, 5 to 27 seconds per state |
| Rule hints | 156, of which 138 distinct |
| Things named that are not in the recorded page | 99, of which 55 distinct |
| Free memory during the run | 56% |

What a reading of the output showed (one reader, not a measured rate):

- **Rule hints are useful.** Examples that the ontology did not hold: Cancel returns to the previous step, Checkout should need a product in the cart, prices stay the same after sorting. The second one matches a gap that free discovery proved.
- **Element hints are mostly noise.** Most are icons that the map already holds under their accessible name ("hamburger menu icon" is the button Open Menu). No picture-only control was found, and the practice app may have none.
- **The model misreads text now and then.** It wrote "Epic failure" where the page says "Epic sadface". A hint is never copied into the map without looking at the application.
- A second model already on the machine (Gemma, 4-bit) returned no usable answer with the same request. Not diagnosed.

**Go** as an advisory reviewer of the map and ontology, run on demand. **No-go** as a source of facts, and still no-go as a dependency: every check passes without it.

## Consequences

- The framework does not depend on Fara.
- Fara gives pixel clicks and a text answer, not locators, which confirms this decision.
- A vision agent needs its own host allow-list ([`guarded_fara.py`](../../tools/fara/guarded_fara.py)).
- Trials use compressed community versions of the model. A weak result counts against that setup, not against Fara itself.

## How we will know it was wrong

- The trial shows vision finds nothing important that the accessibility tree does not.
