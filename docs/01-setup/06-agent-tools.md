# Give the agents their browser

> **Status:** `Working` (the approval and the doctor check before and after it were seen on one machine; a session that was open before the approval still had no browser, as step 3 says; in a new session the planner agent opened the sign-in page and read its fields; it has not yet written a plan)
> **Audience:** QE, Developer, Agent
> **Time:** about 3 minutes, once per machine

```mermaid
flowchart LR
  F[".mcp.json names the tool server"] --> A{"Approved by you?"}
  A -->|"no"| N["Planner, generator and healer agents have no browser"]
  A -->|"yes, then a new session"| Y["Agents can open the app"]
  N --> P["Approve it once in Claude Code"] --> Y
```

**In short:** the planner, generator and healer agents drive a browser through a **tool server** (a small helper program that the agent starts). The file [`.mcp.json`](../../.mcp.json) names it, but Claude Code uses it only after you approve it once. Nobody else can approve it for you, the agent included.

## Purpose

Without the approval, [`automate`](../03-stages/README.md) still finishes, but the plan is written from recorded evidence instead of a fresh look at the application, and the generator agent is skipped. This happened on the first pipeline run (US-005).

## Prerequisites

- [Clone and install](02-clone-and-install.md) is done.
- Claude Code is installed and you are signed in to it.

You do not need this page to run tests, gates or the locator check. None of those use an agent.

## Steps

1. See what is missing.

   ```bash
   npm run doctor
   ```

   **Expected** before approval, near the end:

   ```text
   For the agent pipeline (not needed to run tests):
     [todo] Agent tool server "playwright-test": waiting for your approval
            fix: docs/01-setup/06-agent-tools.md
   ```

2. Start Claude Code in a terminal, in the repository folder.

   ```bash
   claude
   ```

   **Expected:** it says it found a new server in `.mcp.json` and asks whether to use it. Choose to use it for this project. (Wording not recorded while writing.) Then leave with `/exit`.

3. Start a **new** agent session. A session reads its tool servers when it starts, so a session that was already open, in the terminal or in the desktop app, does not gain the browser.

## Check

```bash
npm run doctor
```

**Expected:**

```text
For the agent pipeline (not needed to run tests):
  [ok  ] Agent tool server "playwright-test": approved and connected
```

In a new session, ask the agent: "Use the playwright-test-planner agent to open the sign-in page and tell me its title." An agent with no browser says that its tools are missing.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `could not ask Claude Code` | The `claude` command is not installed or not on your path | Install Claude Code, or open a new terminal |
| No question appears in step 2 | You answered it before | Type `/mcp` inside Claude Code and look for `playwright-test`. To be asked again: `claude mcp reset-project-choices` |
| `approved but not connected` | The server could not start | Run `npm ci`, then `npx playwright run-test-mcp-server --help`; it must print a usage text |
| Approved, but the planner still says it has no browser tools | The session is older than the approval, or it was started in another folder | Start a new session in the repository folder |
| The tools vanished after a Playwright upgrade | The agent files are out of date | `npx playwright init-agents --loop=claude`, then approve again if asked |

## Done when

- `npm run doctor` shows the tool server as `[ok  ]`.
- A new session's planner agent can open the application.

**Related:** [Plan the tests](../03-stages/04-plan.md), [Troubleshooting](05-troubleshooting.md).
