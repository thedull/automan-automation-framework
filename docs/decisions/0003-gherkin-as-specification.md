# 0003: Gherkin is the specification, tests are native Playwright

**Status:** Accepted. Built. Five stories exist and are still provisional (updated 30 December 2026).

## Context

The QE (quality engineer) writes good test cases but does not automate yet. He must own what is tested. **Gherkin** is a plain-language format with Given, When and Then steps.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Gherkin as specification, native Playwright tests | Full Playwright features. No step-matching layer. | Text and code can drift apart. |
| Cucumber runner | Text is executed directly. | Extra layer of step definitions, weaker use of Playwright fixtures and reports. |
| Code only | Least machinery. | The QE cannot own or approve the tests. |

## Decision

The `.feature` file is the approved specification. Tests are ordinary Playwright tests. Each uses `test.step` to mirror Given, When and Then. We do not run Cucumber.

## Consequences

- The QE approves the Gherkin. [`npm run automate`](../../tools/automate.ts) refuses a story that is not approved. The `automate` skill allows it only when a person says so.
- The traceability gate ([`trace.ts`](../../tools/trace.ts)) maps every criterion to a test and back, to limit drift. It links by tag; it does not compare the step text.

## How we will know it was wrong

- Text and tests often disagree even with the gate.
- The QE cannot tell from a test report which step of his scenario failed.
