# 0009: Self-healing in the open, deterministic repair before AI repair

**Status:** Accepted. Planned.

## Context

Interface changes break locators. **Self-healing** means repairing a test automatically. If a repair happens during a run, a failing test turns green and can hide a real bug. **Deterministic** means the same input always gives the same result.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Heal as a proposed change (pull request) | A person sees every change. | A red run stays red until the fix is merged. |
| Heal silently at run time | Fewer red runs. | Can hide real bugs. Never acceptable here. |
| No healing | Simple and safe. | All repair is manual. |

## Decision

1. Never heal silently. A failed run stays red.
2. Classify the failure: product bug, interface change, data or environment, timing, or intended behaviour change. Only interface changes and timing may be healed. Report the others to a person.
3. Repair without AI first: match the recorded role, name, test id, parent and position. One clear match becomes the patch.
4. Then repair with AI: at most three attempts, page objects only.
5. Prove the repair with the same assertions, the stability gate and the fault check.
6. An element healed three times creates a request to developers for a stable test id.

## Consequences

- The first repair step is free and keeps data on the machine.
- We must test the healer with changed pages and with planted real bugs. Targets: at least 80% of interface changes healed, and zero real bugs healed away.

## How we will know it was wrong

- A real bug is healed away, even once.
- Most proposed repairs are rejected by reviewers.
