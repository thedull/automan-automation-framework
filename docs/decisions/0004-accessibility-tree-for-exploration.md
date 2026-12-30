# 0004: The accessibility tree is the source of truth for exploration

**Status:** Accepted. Built. Signed-in pages were explored on 30 December 2026 (22 states).

## Context

Before writing tests, agents must learn the application. The **accessibility tree** is the structured view of a page that a screen reader uses: roles, names and states.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Accessibility tree | Text, repeatable, close to user-facing locators. | Misses purely visual problems and poorly labelled elements. |
| Raw page HTML (DOM) | Complete. | Large and noisy; leads to fragile selectors. |
| Screenshots read by a vision model | Sees what a user sees. | Less exact, costs more, gives no locators. |

## Decision

Explore with the accessibility tree. Record each state: snapshot, URL, action and result. Every entry in the application tree and ontology (the list of business concepts and rules) cites evidence. Inferred rules are marked `assumed`.

## Consequences

- Built: [`explore.ts`](../../tools/explore.ts) replays an exploration plan and records accessibility snapshots. `npm run explore` records, `npm run knowledge:drift` compares. Evidence is in `knowledge/saucedemo/evidence/`.
- Built: the [application tree](../../knowledge/saucedemo/app-tree.yaml) and [ontology](../../knowledge/saucedemo/ontology.yaml), checked by `npm run knowledge:check`.
- Update, 30 December 2026: the signed-in pages are explored. Pages that change in the browser needed a "settle" wait before each recording.
- Exploration done twice should give the same tree.
- Elements with no accessible name need a test id, or a request to developers.

## How we will know it was wrong

- Important screens or controls of the real application do not appear in the tree.
