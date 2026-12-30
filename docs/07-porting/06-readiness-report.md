# Report whether the application is ready for automation

> **Status:** `Working` as a manual template. No tool writes this report.
> **Audience:** QE, Developer and engineering lead
> **Time:** about 30 minutes (estimate, not measured)

```mermaid
flowchart LR
  R["Run the checks"] --> W["Write the report"] --> B["Name the blockers and an owner"] --> D["Decide: continue, fix first, or stop"]
```

**In short:** the report says what works, how long it took, what blocks automation and what you had to change in the shell.

## Purpose

The team decides with facts whether to continue, and developers see what to fix.

## Prerequisites

- You tried [the earlier steps](README.md), even if some failed.

## Steps

1. Run the static checks and keep the result.

   ```bash
   npm run check
   ```

   **Expected:** ends with `Knowledge check passed.` A failure is a result too: write it in the report.

2. Copy this template to `docs/lessons/onboarding-scratch-shop.md`, in the private repository for a real application.

   ```markdown
   # Readiness report: APPLICATION

   Date, commit, environment (no secrets, no personal data).

   ## Verdict
   Ready, ready with limits, or blocked. One sentence why.

   ## What works
   | Step | Result | Time |
   |---|---|---|
   | Create the pack | | |
   | Sign-in | | |
   | Explore and map | | |
   | First story | | |

   ## Blockers
   | Blocker | Effect | Who can fix it (role) | Next step |
   |---|---|---|---|

   ## Changes made to the shell
   Each one is a portability defect. File, change, reason.

   ## Not verified
   What was not run, and why.
   ```

3. Check the typical blockers.

   | Blocker | Why it matters | Possible fix |
   |---|---|---|
   | Missing test ids | Locators depend on text and roles only | Ask developers to add test ids to key elements |
   | No way to create or reset data | Tests depend on each other and on old data | An API, a seed script or a reset job |
   | Unstable environment | Red runs do not mean a defect | A stable test environment, known deploy times |
   | Third-party sign-in | Another host, often with a second factor | A test account or a test-only sign-in approved by the owner |
   | `sessionStorage`-based sessions | `storageState` does not save them | Cookie or local storage sessions in test, or extra setup code (`Planned`) |
   | Application under a sub-path | A base URL with a sub-path is not supported: paths that start with `/` go to the host root | Test it at a host root, or record it as a blocker (known issues in the handbook) |

4. Ask the engineering lead to decide on the verdict.

## Check

Each blocker has a role and a next step. Each claim says whether it was run.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `npm run check` fails on knowledge files | Placeholders or missing evidence | Finish [Explore and map](04-explore-and-map.md), or report it |
| Nobody owns a blocker | No role was asked | Ask the engineering lead to assign one |

## Done when

- The report has a verdict, times, blockers, shell changes and what was not verified.
