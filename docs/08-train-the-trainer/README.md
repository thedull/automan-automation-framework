# Train the trainer: teach this to a group of testers

> **Status:** `Planned`. The material uses working commands, but the programme has not been delivered to a group yet.
> **Audience:** a QE who will teach other QEs
> **Time:** five sessions of about 90 minutes

```mermaid
timeline
  title "Five sessions"
  Session 1 : "Run and read results" : "Stage 1"
  Session 2 : "Read tests and page objects" : "Stages 2 and 3"
  Session 3 : "Stories and evidence" : "Stages 4 and 5"
  Session 4 : "Trust and triage" : "Stages 6 and 7"
  Session 5 : "Review and change" : "Stages 8 to 10"
```

**In short:** you teach the [learning path](../02-onboarding/README.md) in five sessions. Learners do the work on their own machines. You demonstrate briefly, then help.

## Files

| File | Use |
|---|---|
| [Session plans](session-plans.md) | Objectives, agenda, demo, exercises, difficulties |
| [Facilitator checklist](facilitator-checklist.md) | Before, during and after each session |
| [Assessment](assessment.md) | Practical test with scoring |
| [FAQ](faq.md) | Questions testers ask |

## How to run the programme

- **Group size:** up to 6 learners for one trainer (a suggestion, not tested).
- **Spacing:** one or two sessions each week, so learners can practise between them.
- **Pairs:** one types, one reads the output aloud; change every exercise.
- **Ratio:** at most one third demonstration, the rest learner work.
- **No passwords needed:** every exercise uses the public sign-in page.
- **Internet:** the tests open the public demo shop. Have a plan if the network or the site fails: show the sample output in the lessons.
- **Agent:** each learner needs access to an AI coding agent for the "Ask your agent" prompts. Without one, the commands still work.

## What learners need before session 1

[Machine setup](../01-setup/01-machine.md) and [clone and install](../01-setup/02-clone-and-install.md), finished and checked with `npm run doctor`. Do not spend session time on installation.

## Teaching principles

1. Let them see a failure early. Reading red output removes fear.
2. Compare each automation word with a manual testing word.
3. Never fix a learner's machine silently. Say what you do.
4. Say "this is not built yet" when it is not.
