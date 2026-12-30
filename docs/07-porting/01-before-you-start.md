# Confirm that you may automate this application

> **Status:** `Working` as a manual check. No tool checks these answers.
> **Audience:** Everyone
> **Time:** about 15 minutes, plus waiting for answers (estimate, not measured)

```mermaid
flowchart TD
  A["Test environment and hosts known?"] -->|yes| B["Only made-up data?"]
  B -->|yes| C["Data boundary allows an agent to see screens?"]
  C -->|yes| D["A person creates the test accounts"]
  D --> E["Start porting"]
  A -->|no| S["Stop"]
  B -->|no| S
  C -->|"no or undecided"| S
```

**In short:** get three confirmations from a person before you do anything else. If one is missing, stop.

## Purpose

A test run opens pages, records them and saves reports. An agent may see those pages. This must be safe and allowed before the first run.

## Prerequisites

- A working machine ([Setup](../01-setup/01-machine.md)).
- You know who owns the test environment and who decides about data (for example the engineering lead).

## Steps

1. Confirm the **test environment**: its base URL, never production, and every host its pages need (API, sign-in, static files). Write the list down. Requests to other hosts are blocked ([decision 0008](../decisions/0008-host-allow-list-guard.md)).
2. Confirm that the environment holds **only made-up data**.
3. Read [decision 0012: data boundary](../decisions/0012-data-boundary.md). Its status is **PENDING**. Until the owner decides, it says that no real application is explored or automated by agents, and only the practice application is used.
4. Confirm where the code will live. A real application needs a private repository ([decision 0013](../decisions/0013-public-and-private-repositories.md)).
5. Ask a person to create the **test accounts**, one for each user type. That person also creates the credentials file ([Credentials](../01-setup/03-credentials.md)). An agent never sees or types the values.

## Check

You can answer yes, with the name of the role that said so, to: test environment, made-up data, data boundary, test accounts.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Only a production address exists | No test environment | Stop. Ask for a test environment |
| The data is a copy of real data | Personal data may be exposed | Stop. Ask for made-up data |
| Decision 0012 is still `PENDING` | The owner has not decided | Do not use agents on a real application. Ask the owner to decide |
| No test accounts | Nobody was asked | Ask a person to create them |

## Done when

- The base URL and the host list are written down.
- The data is confirmed as made-up.
- The data boundary allows what you plan to do.
- Test accounts exist, or you decided to test public pages only for now.
