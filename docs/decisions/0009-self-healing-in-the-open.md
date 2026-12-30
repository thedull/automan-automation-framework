# 0009: Self-healing in the open, deterministic repair before AI repair

**Status:** Accepted. Deterministic repair is built and measured. Repair with AI is Planned.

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
3. Repair without AI first: compare each element with the recorded test id, name, role, text, tag, type and parent. A clear match becomes the patch. If none is close enough, and exactly one element of the same kind is not used by another working locator, propose it as low confidence.
4. Then repair with AI: at most three attempts, page objects only.
5. Prove the repair with the same assertions, the stability gate and the fault check.
6. An element healed three times creates a request to developers for a stable test id.

## What is built

- [`heal.ts`](../../tools/heal.ts) checks every recorded locator, proposes repairs, and writes them only with `--apply`.
- [`heal-engine.ts`](../../tools/lib/heal-engine.ts) accepts a score of at least 0.6 with a lead of at least 0.15, else tries elimination, else refuses.
- `npm run test:heal` changes a live page and plants bugs. Measured on the sign-in page: 8 of 9 interface changes repaired (89%), 0 repairs to a wrong element, 0 of 8 bugs "repaired" away. This covers 4 locators, a very small sample.
- Classification (step 2) is done by a person or agent, not by the tool. Step 6 (three heals) is not automated.

See the [runbook](../05-runbooks/locator-broken-healing.md). The figures and rules above are those of the first version; see the amendment below.

## Amendment, 30 December 2026: the healer at 30 locators

**What happened.** With the signed-in pages automated, the healer had 30 locators instead of 4. Its own proof then failed badly: 49% of interface changes repaired, 34 repairs to a wrong element, and 20 of 60 planted bugs "repaired" away. Those figures were noted during development; that run's report is not kept in the repository. A richer page has many look-alike neighbours, and "the most similar element" is often another element. This met the first line of "How we will know it was wrong".

**What changed.** The decision (never silent, deterministic first) stands. The repair rules are stricter:

1. A baseline of every element's identity is recorded per page state, in `fingerprints.json`. An element that was already on the page when the locator worked is never a repair candidate.
2. A new method, **content**: a new element with the same text, tag, role and parent.
3. **Elimination** only for controls with a real role, in the same parent.
4. The proof counts separately the changes that leave the element with no test id and no role and name. The right answer there is to refuse and ask for a test id.

**Measured after the change** (`npm run test:heal`, 30 locators): 55 of 66 interface changes repaired (83%), 15 refused because nothing was left to locate the element by, 0 wrong repairs, 0 of 60 bugs hidden.

**Still true.** The healer rewrites only `this.x = page...` lines, so locators scoped to a component root, or written in a shared base class, are checked but not rewritten. Locators built by methods and locators matching several elements have no fingerprint.

## Consequences

- The first repair step is free and keeps data on the machine.
- The healer is tested with changed pages and planted bugs. Targets: at least 80% of interface changes healed, and zero real bugs healed away.

## How we will know it was wrong

- A real bug is healed away, even once.
- Most proposed repairs are rejected by reviewers.
