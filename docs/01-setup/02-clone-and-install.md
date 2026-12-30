# Clone the repository and install it

> **Status:** `Working`
> **Audience:** Everyone
> **Time:** about 10 minutes

```mermaid
flowchart LR
  C["Clone"] --> D["Go into folder"] --> I["npm ci"] --> B["Install browser"] --> K["npm run check"]
```

**In short:** copy the repository, install its packages and the test browser, then run the static checks.

## Purpose

Get a working copy on your machine.

## Prerequisites

- The tools from [Set up your machine](01-machine.md).
- Access to the repository on GitHub.

## Steps

1. Clone the repository. Replace `<owner>` with the account that holds it (look at the repository's address on GitHub).

   ```bash
   gh repo clone <owner>/automan-automation-framework
   ```

   **Expected:** a new folder `automan-automation-framework`. (Output not recorded while writing.)

2. Go into the folder. Run all later commands here.

   ```bash
   cd automan-automation-framework
   ```

   **Expected:** no output.

3. If you use nvm, select the right Node version.

   ```bash
   nvm use
   ```

   **Expected:** a line saying it is using a `v22` version.

4. Install the packages. `npm ci` installs the exact versions in `package-lock.json`.

   ```bash
   npm ci
   ```

   **Expected:** ends without any line starting `npm error`. (Output not recorded while writing.)

5. Download the browser for the tests.

   ```bash
   npx playwright install chromium
   ```

   **Expected:** ends without an error. It may print download progress. (Output not recorded while writing.)

6. Run the static checks.

   ```bash
   npm run check
   ```

   **Expected:** no errors. The last lines are:

   ```text
   Knowledge check for "saucedemo": 5 recorded state(s), test id coverage 100% (43/43).
   Knowledge check passed.
   ```

   Lines that start with `strict mode:` may appear above them. They are warnings, not a failure. The counts change as the knowledge files grow.

## Check

```bash
npx playwright --version
```

**Expected:** `Version 1.66.1`.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `Unknown file extension ".ts"` for `tools/shell-check.ts` | Node is too old to run TypeScript files directly | Use Node 22.18 or newer ([machine setup](01-machine.md)) |
| `npm ci` reports that `package.json` and `package-lock.json` are not in sync | Someone changed one without the other | Ask the author of the change; do not edit the lock file by hand |
| `gh repo clone` says it could not resolve to a repository | Wrong owner name, or no access | Check the address on GitHub and `gh auth status` |

## Done when

- `npm run check` passes.
- Next: [Credentials](03-credentials.md). The public tests in [First green test](04-first-green-test.md) do not need them.
