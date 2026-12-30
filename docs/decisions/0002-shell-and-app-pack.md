# 0002: Shell and app pack, joined by an app profile

**Status:** Accepted. Built; not yet proven on a second application.

## Context

The product is a framework that can be moved to another application. Tests for the practice app alone have little value. Application facts that leak into the framework make a move expensive.

The **shell** is the reusable part. An **app pack** is everything made for one application. The **app profile** is one file, `app.profile.ts`, that holds the facts the shell needs.

## Options considered

| Option | Good | Bad |
|---|---|---|
| Shell plus app packs in one repository | One place to work. A check can enforce the border. | Needs discipline and tooling. |
| Shell as a separately published package | Very strong border. | Release overhead before the design is stable. |
| Copy the whole repository for each app | Easy at first. | Fixes do not flow back. |

## Decision

- Shell: `src/core`, `tools`, `.github`, the Playwright and lint configuration.
- App pack: `src/apps/<app>`, `knowledge/<app>`, `stories/<app>`, `specs/<app>`, `tests/<app>`.
- The profile holds base URL, allowed hosts, test-id attribute, users, default user, signed-in path and faults. The contract is [`app-profile.ts`](../../src/core/app-profile.ts).
- [`automan.config.json`](../../automan.config.json) or the `APP` environment variable selects the app.

## Consequences

- Built: `npm run shell:check` fails if shell files name an app (whole names only), and lint stops `src/core` importing from app packs.
- Built: the Sauce Demo pack has a profile, fixtures, page objects and components, tests for US-001 to US-004, knowledge files and five provisional stories. `specs` is still empty.
- Built: `npm run new-app` creates an app pack from [templates](../../tools/templates/). Planned: automating stories on a second application.
- Fixed: the CI workflow no longer names variables of the practice app. It reads one secret, see [0016](0016-one-secret-for-ci-credentials.md).

## How we will know it was wrong

- The second application needs many changes in shell files. The target is none.
