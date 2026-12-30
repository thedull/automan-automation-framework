# Overnight report, 30 December 2026

> **Status:** `Working` for everything listed under "What works". Written at the end of the first unattended run.
> **Audience:** Engineering lead

## Update, 30 December

The text below this section is the record of the first night and is left as it was written. Since then, on the same day:

| Done | Detail |
|---|---|
| Signed-in work | 22 states explored; application tree with 7 pages including sign-in; ontology rules BR-001 to BR-016, three marked assumed |
| Stories | US-001 to US-005 exist, all `provisional`. US-001 to US-004 are automated: 34 tests including sign-in set-up and seeds. 30 acceptance criteria, 3 pending (US-005) |
| Gates and fault check | All 8 gates pass; 27 of 27 tests proven able to fail; stability is 10 repeats |
| Self-healing | Failed its own proof at 30 locators, then fixed: 55 of 66 (83%) repaired, 15 refused as nothing to locate by, 0 wrong, 0 of 60 bugs hidden. See [decision 0009](../decisions/0009-self-healing-in-the-open.md) |
| Expiring sessions | The session lasts 10 minutes. New profile field `sessionMaxAgeMinutes`; tools sign in again |

Still open:

- US-005 through the `automate` pipeline. It is held on purpose for the first run, and needs a person to approve the story.
- Rehearsal on a second application.
- OpenRouter and AWS trials.
- Magentic-UI two-model delegation.
- Measured time and cost per story.
- The [compliance decision on data](../decisions/0012-data-boundary.md).

## The first night

```mermaid
flowchart LR
  subgraph Done["Done and verified"]
    A["Shell and first app pack"] --> B["Explorer and knowledge files"]
    B --> C["Eight gates and evidence report"]
    C --> D["Self-healing with proof"]
    D --> E["Pipeline skills and scaffold"]
    E --> F["Handbook"]
    G["Fara and Magentic-UI, local"]
  end
  subgraph Blocked["Blocked: needs the credentials file"]
    H["Explore signed-in pages"] --> I["Four more stories"]
    I --> J["Their page objects and tests"]
    J --> K["First story through the automate skill"]
  end
  Done --> Blocked
```

**In short:** the shell is built, tested and green in CI, and it is larger than planned for one night. The Sauce Demo content behind the login is **not** done, because the credentials file was never created and an agent must not type or store a password. One command from you unblocks it.

## What I need from you first

1. Copy the password shown on the Sauce Demo sign-in page, then create the credentials file from your clipboard:

   ```bash
   mkdir -p ~/.config/automan && printf 'SAUCE_USERNAME=standard_user\nSAUCE_PASSWORD=%s\n' "$(pbpaste)" > ~/.config/automan/.env && chmod 600 ~/.config/automan/.env
   ```

2. Give CI the same values, as one secret:

   ```bash
   gh secret set TEST_ENV --repo thedull/automan-automation-framework < ~/.config/automan/.env
   ```

3. Tell the agent to continue. It will explore the signed-in pages, write the remaining stories and automate them.

## What works

Every item was run, not only written. CI runs three jobs on each push: static checks, end-to-end tests and quality gates.

| Area | What exists | Proof |
|---|---|---|
| Shell and app pack | `src/core` is free of app names; `npm run shell:check` enforces it | Passes locally and in CI |
| Tests | 5 tests for story US-001 (sign-in, signed-out cases) plus 2 seed tests, written with fixtures, page objects and `test.step` mirroring the Gherkin | Pass locally and in CI; 50 of 50 in the stability run |
| Exploration | `npm run explore` records 5 states of the sign-in page; a second run is identical; `npm run knowledge:drift` compares with the live app | No drift |
| Knowledge | Application tree and ontology for the sign-in page, every entry tied to evidence; diagrams generated from the data | `npm run knowledge:check`: 100% of test ids covered (43 of 43) |
| Gates | `npm run gates` runs eight gates and writes the evidence report a QE reviews | All eight pass for US-001 |
| Fault check | Four deliberate defects; each targeted test must fail | 5 of 5 tests proven able to fail |
| Self-healing | Fingerprints, repair by similarity and by elimination, never silent | Proof run: 8 of 9 interface changes repaired, 0 wrong repairs, 0 of 8 real bugs hidden. Sample is small: 4 locators. |
| Secret safety | Passwords stay out of report step titles; CI refuses to upload artifacts that contain a secret | Both verified with a dummy value |
| Pipeline | Skills `draft-story`, `automate`, `heal-locators`, `onboard-app`; Playwright's planner, generator and healer agents; `npm run automate` with a spending cap | Skills are written. **`automate` has not been run on a story yet.** |
| Porting | `npm run new-app` creates a working app pack | Verified with a throwaway pack: type-checks and its first test passes within seconds |
| Vision agents | Fara1.5-4B runs on this laptop through `fara-cli` and through Magentic-UI in its sandbox | Correct result in about 40 s; see [the trial notes](../lessons/local-vision-agents-trial.md) |
| Handbook | Start here, setup, onboarding, stages, best practices, runbooks, pipelines, porting, train-the-trainer, decisions, cost, lessons | `npm run docs:check`: every link resolves and every diagram parses |
| Handbook acceptance | A fresh agent with only the handbook and a clean clone reached a passing check, passing tests, the HTML report and an evidence report | It found 12 problems, including a Node version trap that blocked it. All 12 are fixed. The QE has not tried it yet. |

## What does not work or is not done

| Item | State | Why |
|---|---|---|
| Signed-in pages: catalogue, cart, checkout, sign-out | Not explored | No credentials file |
| Stories 2 to 5 and their tests | Not written | They would describe pages nobody has observed |
| US-001 criteria AC6 and AC7 (valid sign-in, locked-out account) | Marked pending in the story | Need credentials |
| A story through the `automate` skill, as a pull request | Not run | Needs an approved story and signed-in pages |
| Magentic-UI with both models | Runs, but the orchestrator ends without handing work to the browser agent | Not diagnosed yet; suspects are in the trial notes |
| Fara 9B model | Not downloaded | Skipped to save disk and time; the 4B model answered the question |
| Rehearsal on a second application, OpenRouter, AWS, AI inside CI | Not started | Out of scope for the night, as planned |
| Faulty demo users as faults | Listed in the profile, not used | Need signed-in stories |

## Things found on the way that you should know

1. **A password would have leaked into public CI reports.** Playwright writes typed values into step titles. This is fixed and guarded, and it is the strongest argument for the gates: it was found by a second agent reviewing the first one's work.
2. **GitHub blocked one workflow as possibly malicious.** My first design passed all repository secrets to a step. I replaced the design instead of approving the run.
3. **The fault check caught weak assertions on day one.** Tests that checked an error's text passed while the error was hidden from the user.
4. **Sauce Demo's session is a plain cookie.** I used that only as a deliberate fault, not to get past the missing credentials.

## Decisions waiting for you

| Decision | Options | Where |
|---|---|---|
| Approve or correct story US-001 | Set `status: approved` in the story file, or edit it | `stories/saucedemo/US-001-sign-in.md` |
| Data boundary for a real application | Three options, to discuss with the client | [Decision 0012](../decisions/0012-data-boundary.md) |
| Branch protection and a bot identity for pull requests | Needed before the QE approves alone | [Decision 0011](../decisions/0011-qe-approves-a-bot-authors.md) |
| Keep, shrink or drop the vision-agent track | After one trial on dense pages | [Trial notes](../lessons/local-vision-agents-trial.md) |
| The QE's GitHub username | So the QE can be invited to the repository | - |
| Baseline: hours per story and per regression today | Needed to report a reduction, not only times | [Cost model](../cost/cost-model.md) |

## Left on your machine

- About 13 GB of models and sandbox images: Fara1.5-4B in Ollama (`ollama rm fara15-4b hf.co/bartowski/Fara1.5-4B-GGUF:Q4_K_M` removes it), MagenticBrain in the Hugging Face cache, and two Python environments in the project folder (`.venv-fara`, `.venv-magentic`, both git-ignored).
- The model servers and Magentic-UI were stopped. No system setting was changed and none of your applications was closed.

## Where to look first

1. [The system on one page](README.md)
2. The evidence report: run `npm run gates -- --story US-001`, then open `.automan/evidence.md`
3. [The pipeline, stage by stage](../03-stages/README.md)
4. [Lessons and what each one turned into](../lessons/README.md)
5. [Known issues](../lessons/known-issues.md)
