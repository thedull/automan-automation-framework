# Facilitator checklist

> **Status:** `Planned` (not used with a group yet)
> **Audience:** Trainer
> **Time:** about 30 minutes of preparation per session

```mermaid
flowchart LR
  B["Before"] --> D["During"] --> A["After"]
```

**In short:** run every command of the session yourself on the day before. Software and the demo web site change.

## Before the programme

- [ ] Each learner has access to the repository and a GitHub account.
- [ ] Each learner finished [setup](../01-setup/01-machine.md) and `npm run doctor` shows no `[FAIL]`.
- [ ] Each learner has an AI coding agent, or you decided to skip the agent prompts.
- [ ] You know who may approve and merge pull requests.
- [ ] No learner needs a real password or a real company system.

## Before each session

- [ ] Get the newest version of the repository.

  ```bash
  git pull
  ```

- [ ] Run the checks.

  ```bash
  npm run check
  ```

- [ ] Run the public tests.

  ```bash
  npm run test:public
  ```

- [ ] Do the session's exercises once. Compare the output with the lesson pages.
- [ ] Confirm your files are clean.

  ```bash
  git status --short
  ```

## During each session

- [ ] One npm command at a time in each folder.
- [ ] No password on a shared screen.
- [ ] Learners read output aloud before you explain it.
- [ ] Write unanswered questions where everyone can see them.
- [ ] Say "Planned" for things that do not exist.

## After each session

- [ ] Every learner restored their exercise changes.
- [ ] Note where people were stuck.
- [ ] Report a wrong lesson page as a change to the repository.
- [ ] Add new questions to the [FAQ](faq.md).
