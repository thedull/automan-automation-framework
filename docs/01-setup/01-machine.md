# Set up your machine: tools installed and signed in

> **Status:** `Working`
> **Audience:** Everyone
> **Time:** about 30 minutes

```mermaid
flowchart LR
  T["Terminal"] --> G["git and GitHub CLI"] --> N["Node from .nvmrc"] --> E["Editor"] --> S["Next: clone"]
```

**In short:** you need git, the GitHub CLI, Node.js and a text editor. The repository is public, so cloning it does not need the GitHub CLI or a sign-in. This page is for macOS first. On Windows or Linux use the same tools from their official sites (this repository's steps were not verified there).

## Purpose

Prepare a clean computer so the next pages work.

## Prerequisites

- A Mac where you may install software.
- A GitHub account.
- [Homebrew](https://brew.sh) installed (a package installer for macOS). Follow the instructions on its website.
- The Terminal app (in Applications, Utilities).

## Steps

The output of the install commands was not recorded while writing this page, because nothing was installed. Success means the command ends without an error.

1. Install git and the GitHub CLI.

   ```bash
   brew install git gh
   ```

   **Expected:** ends without an error.

2. Check git.

   ```bash
   git --version
   ```

   **Expected:** a line that starts with `git version`, for example `git version 2.54.0 (Apple Git-157)`.

3. Check the GitHub CLI.

   ```bash
   gh --version
   ```

   **Expected:** a line like `gh version 2.101.0 (2026-09-15)`.

4. Sign in to GitHub. You type your password yourself, in the browser. Never give it to an agent or paste it into a chat.

   ```bash
   gh auth login
   ```

   **Expected:** the command asks questions, opens the browser and reports that you are logged in.

5. Confirm the sign-in.

   ```bash
   gh auth status
   ```

   **Expected:** a line like `✓ Logged in to github.com account <your-user> (keyring)`.

6. Install Node.js version 24, the version named in the repository file `.nvmrc`. The project needs 22.18 or newer. Use a version manager, for example [nvm](https://github.com/nvm-sh/nvm) (follow its install instructions, then open a new Terminal window).

   ```bash
   nvm install 24
   ```

   **Expected:** ends by saying it is now using a version that starts with `v24`.

7. Check Node.

   ```bash
   node --version
   ```

   **Expected:** a version that starts with `v24.`. Any version from `v22.18` upwards is accepted (`v26` also worked while writing), but CI uses the version in `.nvmrc`.

8. Install an editor. Visual Studio Code is a common choice; any text editor works. Download it from its official site.

## Check

`git --version`, `gh auth status` and `node --version` all work.

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `command not found: brew` | Homebrew is not installed or not on your path | Follow the "next steps" that Homebrew printed, then open a new Terminal |
| `command not found: nvm` | The terminal started before nvm was installed | Open a new Terminal window |
| `node --version` shows a version older than `v22.18` | Another Node is selected, or the new one is not installed | Run `nvm install 24`, then `nvm use 24`. Inside the cloned repository, `nvm install` then `nvm use` are enough |

## Done when

- git, `gh` (signed in), Node 22.18 or newer and an editor are available.
- Next: [Clone and install](02-clone-and-install.md).
