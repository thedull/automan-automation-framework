# Runbooks: what to do when something breaks

> **Status:** `Working` (each runbook states what is built and what is Planned)
> **Audience:** Everyone

```mermaid
flowchart TD
  R["A build is red: what now?"] --> H{"Did any job or step run?"}
  H -- "no, GitHub says action required" --> W["workflow-blocked-by-github"]
  H -- "yes" --> Q{"Which part is red?"}
  Q -- "secret found in artifacts" --> S["secret-found-in-artifacts"]
  Q -- "sign-in or session message" --> X["expired-or-missing-session"]
  Q -- "Drift in files" --> K["knowledge-drift"]
  Q -- "Locators broken" --> L["locator-broken-healing"]
  Q -- "Fault check FAILED" --> F["fault-check-survivor"]
  Q -- "a test, static check or other gate" --> A{"Passes on a second run with no change?"}
  A -- "yes" --> Y["flaky-test"]
  A -- "no" --> B["red-build"]
```

**In short:** a runbook is a short procedure for one problem. Find your message, open that page. A red result is information: never make it green by weakening a check.

| Runbook | Use it when |
|---|---|
| [Red build](red-build.md) | Start here when you are not sure |
| [Flaky test](flaky-test.md) | A test passes and fails with no change |
| [Broken locator and healing](locator-broken-healing.md) | A page element is no longer found |
| [Fault-check survivor](fault-check-survivor.md) | A test did not fail when it should |
| [Knowledge drift](knowledge-drift.md) | The live app differs from the recorded map |
| [Expired or missing session](expired-or-missing-session.md) | Signed-in tests are skipped or land on the sign-in page |
| [Secret found in artifacts](secret-found-in-artifacts.md) | The artifact scan fails |
| [Workflow blocked by GitHub](workflow-blocked-by-github.md) | A run shows "action required" |
