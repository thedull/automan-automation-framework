---
name: automate
description: Automate an approved story end to end for the active app - explore, plan, write page objects and tests, add faults, run every gate, repair, review blind and open a pull request with an evidence report. Use when asked to automate a story id such as US-012.
---

# Automate a story

Goal: from an approved story to a pull request a QE can approve from evidence, with no hand-written code and no person in between.

## Before you start

1. Read the story `stories/<app>/US-NNN-*.md` and its `.feature`.
2. **Stop if `status` is not `approved`**, unless the person who started you said in this conversation to proceed with a provisional story. Then say so in the pull request.
3. Read `docs/04-best-practices/`, `knowledge/<app>/` and the app's `fixtures`, `pages` and `faults.ts`.
4. Check that the `playwright-test` tools are available to you. If they are not, the planner, generator and healer agents cannot open a browser: say so at once and point to `docs/01-setup/06-agent-tools.md`. Only the person can approve the tool server; never approve it or change settings to enable it yourself. You may continue from the recorded evidence in `knowledge/<app>/evidence/`, and then the plan and the pull request must say so.
5. Create a branch `automate/US-NNN`. Record the start time in `.automan/runs/US-NNN.steps.json`.

## Steps

1. **Explore what the story touches.** If a page or state is missing from `knowledge/<app>/app-tree.yaml`, find it with the Playwright browser tools, add the route to `knowledge/<app>/explore.plan.yaml`, run `npm run explore`, then update the tree and the ontology. `npm run knowledge:check` must pass. When you add a page, run `npm run discover` afterwards and deal with what it reports for that page.
2. **Plan.** Use the `playwright-test-planner` agent with the matching seed test to write `specs/<app>/US-NNN.md`, one section per criterion.
3. **Page objects.** Add or extend page objects and components under `src/apps/<app>/`. Register them in `pages/index.ts` and expose them through the app's fixtures.
4. **Tests.** Use the `playwright-test-generator` agent. Each test:
   - imports `test` and `expect` from the app's fixtures;
   - carries the tag `@US-NNN-ACn` of the criterion it proves;
   - mirrors the Gherkin steps with `test.step`;
   - asserts what the user sees, with web-first assertions.
5. **Faults.** For every criterion add at least one fault to `src/apps/<app>/faults.ts` that breaks it.
6. **Fingerprints.** Run `npm run heal:record`.
7. **Gates.** Run `npm run gates -- --story US-NNN`. Read `.automan/evidence.md`.
8. **Repair, at most three rounds.** Use the `playwright-test-healer` agent or fix it yourself, then run the gates again. The healer's own instructions allow `test.fixme()` and changed assertions; here they are forbidden, so tell it the rules below each time you start it.
9. **Blind review.** Start a fresh subagent on a cheaper model. Give it only the story, the feature file and the diff. Ask whether each test truly proves its criterion and whether any rule in `docs/04-best-practices/` is broken. Fix real findings and run the gates again.
10. **Pull request.** Commit, push the branch and open a pull request whose body is `.automan/evidence.md`, followed by the list of anything you could not do. Record the end time, repair rounds and review findings in `.automan/runs/US-NNN.steps.json`. (`npm run automate` adds cost and duration in `US-NNN.run.json`.) Never merge it.

## Rules that are never broken

- **Do not weaken a test to make it pass.** No removed or loosened assertion, no `skip`, `fixme` or `fail`, no longer timeouts, no retries.
- **Repairs change page objects, not expectations.** If the application does something different from the story, stop and report a suspected product bug with the evidence. Do not bend the test.
- **Locators live in page objects, assertions live in tests.** Lint enforces both.
- **Secrets:** use `fillSecret` for secret fields. Never print, log or commit a credential. Never sign in by hand; tests start from the saved session.
- **Stay on the allow-list.** Only the hosts in the app profile.
- **The shell stays generic.** Nothing under `src/core`, `tools`, `.github` or `.claude/skills` may name an app. `npm run shell:check` enforces it.
- **If a gate cannot pass after three rounds, stop.** Open a draft pull request that says what failed and why. A red report is a valid result; a green one that was forced is not.

## Model tiering

Use the cheapest model that can do the step well: exploration notes, command runs and formatting on the smallest model; page objects, tests and the blind review on the mid-size model; the design decisions on the main model.

## Done when

All gates pass, the blind review has no open finding, and the pull request is open with the evidence report. Or the run has stopped with a clear report of what blocked it.
