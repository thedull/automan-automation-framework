# Learning path: from manual tester to reviewing and changing automated tests

> **Status:** `Working` for stages 1 to 7, 9 and 10. Stage 8 is `Planned` (the agent pipeline has not completed a story yet).
> **Audience:** QE
> **Time:** about 6 hours in total (an estimate, not measured with a learner)

```mermaid
flowchart TD
  subgraph read["Read"]
    S1["1 Run tests and read results"] --> S2["2 Read a test"] --> S3["3 Read a page object"]
  end
  subgraph specify["Specify and judge"]
    S4["4 Write a story and Gherkin"] --> S5["5 Traceability and evidence"] --> S6["6 Prove a test can fail"] --> S7["7 When something breaks"]
  end
  subgraph deliver["Deliver"]
    S8["8 Automate with the agent (Planned)"] --> S9["9 Review a pull request"] --> S10["10 Change a page object"]
  end
  S3 --> S4
  S7 --> S8
```

**In short:** ten short lessons, in order. Each one has a goal, steps with real output, exercises with solutions, a quiz, and prompts for your AI coding agent. All exercises use the sign-in page, which needs no password.

## The stages

| Stage | After it you can | Time (estimate) | Needs the credentials file? |
|---|---|---|---|
| [1 Run and read results](01-run-and-read-results.md) | Run the tests, read a failure, open a trace | 40 min | No |
| [2 Read a test](02-read-a-test.md) | Say what a test checks and what it does not | 40 min | No |
| [3 Read a page object](03-read-a-page-object.md) | See how a test finds things on the page | 30 min | No |
| [4 Write a story and Gherkin](04-write-a-story-and-gherkin.md) | Write criteria that can be automated | 45 min | No |
| [5 Traceability and evidence](05-traceability-and-evidence.md) | Judge a result without reading code | 30 min | No |
| [6 Prove a test can fail](06-prove-a-test-can-fail.md) | Detect a test that protects nothing | 40 min | No |
| [7 When something breaks](07-when-something-breaks.md) | Sort a failure into one of five causes | 45 min | No |
| [8 Automate a story with the agent](08-automate-a-story-with-the-agent.md) (`Planned`) | Know what the agent will do and what you must check | 30 min | No for the sign-in page |
| [9 Review a pull request](09-review-and-approve-a-pull-request.md) | Accept or send back a change | 30 min | No |
| [10 Change a page object](10-change-a-page-object-yourself.md) | Make a small code change safely | 45 min | No |

**About signed-in pages.** The catalogue, cart and checkout are automated (`tests/saucedemo/`), but they need the credentials file. No lesson needs them, so every exercise works without a password. Outputs shown in the lessons are those of a machine with no saved session.

## Before you start

1. Finish [machine setup](../01-setup/01-machine.md), then [clone and install](../01-setup/02-clone-and-install.md), then [your first green test](../01-setup/04-first-green-test.md). No credentials yet? Skip [credentials](../01-setup/03-credentials.md) and do steps 1 to 3 of the first green test; they need none.
2. Have the [glossary](../00-start-here/glossary.md) open.
3. Open a Terminal and go to the repository folder. All commands run there.

## Rules for every exercise

- Run one npm command at a time. The tools share files in `.automan/`.
- Exercises that change a file end with `git restore <file>`. It throws away **every** uncommitted change in that file. Do the exercises only on files where you have no work of your own. Check first:

  ```bash
  git status --short
  ```

  **Expected:** no line for the file you are about to change.

- Never write a password in a file, a chat or a prompt.

## Using your AI coding agent

The "Ask your agent" prompts are for Claude Code, started in the repository folder. An agent can be wrong. Ask it to show you the command output that supports its answer.

## Done when

You can do the [practical assessment](../08-train-the-trainer/assessment.md). To teach others, see [train the trainer](../08-train-the-trainer/README.md).
