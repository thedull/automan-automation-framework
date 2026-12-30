# 0015: Model tiering for agent work

**Status:** Accepted. A working practice; not enforced by code.

## Context

AI models differ in ability, cost and usage limits. Using the strongest model for everything wastes money and can stop the work at a limit.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Tiers by kind of work | Lower cost; limits last longer. | Someone must assign the tier. |
| Strongest model for all | Simple. | Expensive. |
| Cheapest model for all | Cheap. | Weak design and review. |

## Decision

| Tier | Work |
|---|---|
| Fable (strongest) | Coordination, ontology, framework and gate design, final review |
| Sonnet | Page objects, tests, handbook pages and diagrams from an agreed outline |
| Haiku (smallest) | Snapshot collection, inventories, running commands, format and link checks |
| No model | Test runs, gates, deterministic healing, generated diagrams |

Blind reviews run on Sonnet. Fable looks only at what they flag.

## Consequences

- Ordinary test runs use no AI, so they are fast, cheap and private.

## How we will know it was wrong

- Work from smaller tiers is often redone by a stronger model.
- Cost per story does not fall.
