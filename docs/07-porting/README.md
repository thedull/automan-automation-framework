# Put the shell on a new application

> **Status:** `Working` for the scaffold tool and the public first test (run on a placeholder site). Signed-in steps and a port of a real application were not run while writing.
> **Audience:** QE and Developer
> **Time:** about 1 day for the first story (estimate, not measured)

```mermaid
flowchart LR
  subgraph Shell["Shell: reused as it is"]
    Core["src/core"]
    Tools["tools, new-app templates"]
    Skills[".claude/skills, .github"]
  end
  subgraph Pack["App pack: one per application"]
    Code["src/apps/NAME"]
    Know["knowledge/NAME"]
    Stories["stories/NAME and specs/NAME"]
    Tests["tests/NAME"]
  end
  Tools -->|"npm run new-app creates"| Pack
  Core -->|"base fixtures, host guard, sign-in helpers"| Code
  Code --> Tests
  Know --> Stories --> Tests
```

**In short:** the shell never names an application. To port it, you create an app pack and fill it in. You should not need to change the shell; if you do, record why.

## What is created for each application

| Path | Content |
|---|---|
| `src/apps/NAME/app.profile.ts` | Address, allowed hosts, test-id attribute, user types |
| `src/apps/NAME/pages/` | `home.page.ts`, `sign-in.page.ts` and the registry `index.ts` |
| `src/apps/NAME/fixtures/index.ts` | The `test` and `expect` that test files import |
| `src/apps/NAME/faults.ts` | Deliberate defects (empty at the start) |
| `knowledge/NAME/` | Explore plan, app tree, ontology. The explorer adds `evidence/` |
| `stories/NAME/`, `specs/NAME/` | Empty at the start |
| `tests/NAME/` | `home.public.spec.ts` (one `@seed` test) and `auth.setup.ts` (sign-in skeleton) |

## Pages, in order

1. [Before you start](01-before-you-start.md)
2. [Create the app pack](02-create-the-app-pack.md)
3. [Sign-in](03-sign-in.md)
4. [Explore and map](04-explore-and-map.md)
5. [First story](05-first-story.md)
6. [Readiness report](06-readiness-report.md)

One page: [checklist](checklist.md). An agent can do the same work with the [`onboard-app` skill](../../.claude/skills/onboard-app/SKILL.md).

The example name in these pages is `scratch-shop`, and its address is `https://example.com`, a placeholder site. Use your own name and address.

## A real application needs a private repository

This repository is public and holds practice content only ([decision 0013](../decisions/0013-public-and-private-repositories.md)). Put the pack of a real application in a private repository. That private repository is `Planned`.
