# 0005: A vision model (Fara) is a second explorer only

**Status:** Accepted. Planned (not tried yet).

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

## Consequences

- The framework does not depend on Fara.
- Trials use compressed community versions of the model. A weak result counts against that setup, not against Fara itself.

## How we will know it was wrong

- The trial shows vision finds nothing important that the accessibility tree does not.
