# 0017: Fault injection is a quality gate

**Status:** Accepted. Built.

## Context

A generated test can pass and check nothing. A test that asserted only an error's text passed while the error was invisible to the user. A **fault** is a deliberate defect, switched on only inside the test browser.

## Options considered

| Option | Good | Bad |
|---|---|---|
| A written fault per criterion, checked by a gate | Proves each test can fail. Readable by a QE. | Faults must be written and kept up to date. |
| Automatic mutation of application code | Many defects without writing them. | Needs the application's source and a build. |
| Review only | No tooling. | Misses weak assertions like the one above. |

## Decision

Each app pack lists faults in `faults.ts`, each naming the criteria it must break. [`fault-check.ts`](../../tools/fault-check.ts) runs the tagged tests with each fault on. The gate fails when a test **survives** (still passes) or when no fault makes a test fail (**unproven**).

## Consequences

- Every criterion needs at least one fault.
- A weak fault can give false comfort: it proves the test notices that defect only.
- Signed-in tests are checked only where a saved session exists. The CI gates job has one only when the `TEST_ENV` secret is complete.
- The run takes longer: about 25 seconds for 5 tests here.
- Update, 30 December 2026: 27 of 27 tests are proven able to fail. The full check took about three minutes.

## How we will know it was wrong

- A real bug passes a test that the gate called proven.
- Writing faults costs more time than the weak tests they find.
