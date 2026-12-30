# Join an existing build: run the tests after your application deploys

> **Status:** `Planned` (no reusable workflow exists in this repository yet)
> **Audience:** Developer | Agent
> **Time:** not measured yet

```mermaid
sequenceDiagram
  participant App as Application pipeline
  participant WF as Reusable test workflow
  participant Env as Test environment
  App->>App: Build (unchanged)
  App->>Env: Deploy
  App->>WF: Call with environment URL and suite name
  WF->>Env: Run tests
  WF-->>App: Result and report
```

**In short:** the application pipeline calls one workflow after it deploys. The application build is not changed. A **reusable workflow** is a GitHub Actions workflow that another workflow can call.

## Purpose

Run the right tests against a freshly deployed environment, from the application's own pipeline.

## Prerequisites

All of these are Planned or must be arranged by the team:

- A reusable workflow in the test repository.
- The environment URL in `BASE_URL`. This part is built: [`playwright.config.ts`](../../playwright.config.ts) reads it and refuses a host that is not allowed. The explorer and healer read it too.
- The environment's host is in the profile's `allowedHosts`, see [decision 0008](../decisions/0008-host-allow-list-guard.md).
- The CI runner can reach the environment over the network.
- Test credentials stored as one secret, `TEST_ENV`, see [decision 0016](../decisions/0016-one-secret-for-ci-credentials.md).
- For a real application, the [data boundary decision](../decisions/0012-data-boundary.md).

## Steps

The files below show the intended shape. They are a sketch, not working code.

1. Add the reusable workflow to the test repository.

   ```yaml
   # .github/workflows/e2e-reusable.yml (Planned)
   on:
     workflow_call:
       inputs:
         environment-url: { type: string, required: true }
         suite: { type: string, required: true }      # for example "@smoke"
         blocking: { type: boolean, default: false }  # false means report-only
       secrets:
         TEST_ENV: { required: true }
   jobs:
     e2e:
       runs-on: ubuntu-latest
       continue-on-error: ${{ !inputs.blocking }}
       env:
         BASE_URL: ${{ inputs.environment-url }}      # host must be in allowedHosts
       steps:
         - uses: actions/checkout@v7
           with:
             repository: OWNER/TEST-REPO              # without this, the caller's repository is checked out
             # a private test repository also needs a token here
         - uses: actions/setup-node@v7
           with: { node-version-file: .nvmrc, cache: npm }
         - run: npm ci
         - run: npx playwright install --with-deps chromium
         - run: node tools/ci-env.ts
           env:
             TEST_ENV: ${{ secrets.TEST_ENV }}
         - run: npx playwright test --grep "$SUITE"
           env:
             SUITE: ${{ inputs.suite }}
         - run: npm run scan:artifacts
           if: ${{ !cancelled() }}
         - uses: actions/upload-artifact@v7
           if: ${{ !cancelled() }}
           with: { name: e2e-report, path: blob-report/ }
   ```

2. Call it from the application pipeline, after the deploy job.

   ```yaml
   # In the application repository (Planned)
   jobs:
     # ...existing build and deploy jobs stay as they are...
     e2e:
       needs: deploy
       uses: OWNER/TEST-REPO/.github/workflows/e2e-reusable.yml@TAG
       with:
         environment-url: https://test.example.com
         suite: "@smoke"
       secrets:
         TEST_ENV: ${{ secrets.TEST_ENV }}
   ```

## Check

The application pipeline shows the test job after the deploy job, with a report attached.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| Every page load is blocked | Environment host is not in `allowedHosts` | Add the host to the app profile, with review |
| Missing environment variable message | Secrets were not passed to the workflow | Pass them in the `secrets:` block |
| Timeouts on the first page | The runner cannot reach the environment | Use a runner inside the network |

## Done when

- The application pipeline runs the chosen suite against the deployed URL.
- The application build steps are unchanged.
