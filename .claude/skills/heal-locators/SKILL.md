---
name: heal-locators
description: Check every page-object locator of the active app against the live application, repair the broken ones in the open, prove the repair and open a pull request. Use when tests fail because the interface changed, or on a schedule to catch drift.
---

# Heal locators

Healing is never silent. A broken locator keeps the run red until a visible, reviewed change fixes it.

## Steps

1. Run `npm run knowledge:drift` and `npm run heal`. If both pass, report that nothing is broken and stop.
2. Read `.automan/heal-report.md`. For each broken locator decide the cause:
   - **Interface change** (renamed, moved, relabelled): can be healed.
   - **Timing:** fix the wait in the page object with a web-first assertion in the test; never a fixed wait.
   - **Product bug, missing feature, data or environment problem, or intended behavior change:** do not heal. Report it to a person with the evidence.
3. For interface changes run `npm run heal -- --apply`. It rewrites only the locator in the page object.
4. For a locator the tool refused, you may look at the page with the Playwright browser tools and propose a locator yourself, at most three attempts. Change page objects only.
5. A repair made "by elimination" is low confidence. Say so in the pull request and ask the reviewer to confirm it.
6. Run `npm run explore` if the application really changed, review the diff of the evidence, and update `knowledge/<app>/app-tree.yaml`. Then `npm run heal:record`.
7. Run `npm run gates`. The same assertions must pass, and the fault check must still pass.
8. Open a pull request with `.automan/heal-report.md` and `.automan/evidence.md`. Never merge it.
9. If the same element has now been healed three times, open an issue asking the developers for a stable test id.

## Rules

- Never change an assertion, a story or a Gherkin file in a healing change.
- Never accept a repair that points at a different element. When unsure, refuse and report.
