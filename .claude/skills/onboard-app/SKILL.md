---
name: onboard-app
description: Put the automation shell on a new application - create its app pack, get sign-in working, explore it, build the knowledge files, draft the first story and report what blocks automation. Use when porting the framework to another app.
---

# Onboard an application

The shell is reused as it is. Everything about the new application goes into its app pack.

## Before you start

Confirm with the person, and stop if any answer is missing:

1. The base URL of a **test environment**, never production, and every host it needs.
2. That the environment holds only made-up data, and that the data-boundary decision (`docs/decisions/0012-data-boundary.md`) allows an AI agent to see its screens.
3. Test accounts per user type. The person creates the credentials file; you never see or type the values.

## Steps

1. Create the pack: `npm run new-app -- <name>`. Set `APP=<name>` for every later command.
2. Fill in `src/apps/<name>/app.profile.ts`: URL, allowed hosts, test-id attribute, user types with the names of their environment variables, the signed-in path, elements to redact.
3. Run `npm run doctor`. Fix what it lists.
4. Sign-in: write the sign-in page object and `tests/<name>/auth.setup.ts`. Run the setup project until the session is saved.
5. Explore with the Playwright browser tools, starting from the saved session. Record every state in `knowledge/<name>/explore.plan.yaml`, then run `npm run explore` twice. The second run must show no change.
   Then run `npm run discover`. **Before the first run on an application with real data, list every control that must not be used in `discovery.avoid` of the app profile, and ask the person who started you to confirm the list.** Record each finding in the plan and the map, or accept it with a reason in `knowledge/<name>/discovery.review.yaml`. Never accept a finding only to make the report shorter.
6. Write `knowledge/<name>/app-tree.yaml` and `ontology.yaml` from the evidence. `npm run knowledge:check` must pass.
7. Draft the first story with the `draft-story` skill, for the most critical flow.
8. Write the readiness report `docs/lessons/onboarding-<name>.md`:
   - what works, with times for each step above;
   - what blocks automation: missing test ids, no way to create or reset data, unstable environment, third-party sign-in;
   - every change you had to make to the shell. Each one is a portability defect and becomes a lesson.

## Rules

- Do not copy another app's page objects, stories or faults.
- Do not change the shell to fit the application without recording why.
- `npm run shell:check` must pass at the end.
