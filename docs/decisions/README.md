# Decisions

> **Status:** `Working` (the index is current; each record states what is built and what is Planned)
> **Audience:** Everyone

```mermaid
flowchart LR
  A["Context"] --> B["Options"] --> C["Decision"] --> D["Consequences"] --> E["How we know it was wrong"]
  E -. "if it happens, write a new record" .-> A
```

**In short:** one record per decision. A record says why we chose, so people and agents do not reopen it without new facts. To change a decision, add a new record and mark the old one as replaced.

| No. | Decision | Status |
|---|---|---|
| [0001](0001-playwright-with-typescript.md) | Playwright with TypeScript | Accepted. Built. |
| [0002](0002-shell-and-app-pack.md) | Shell and app pack, joined by an app profile | Accepted. Built; not yet proven on a second application. |
| [0003](0003-gherkin-as-specification.md) | Gherkin is the specification, tests are native Playwright | Accepted. Built. |
| [0004](0004-accessibility-tree-for-exploration.md) | The accessibility tree is the source of truth for exploration | Accepted. Built. |
| [0005](0005-fara-as-second-explorer.md) | A vision model (Fara) is a second explorer only | Accepted. Go as an advisory reviewer of the map; no-go as a source of facts or a dependency. |
| [0006](0006-locators-and-assertions.md) | Page objects hold locators and actions, tests hold assertions | Accepted. Built. |
| [0007](0007-sign-in-by-setup-project.md) | Sign in with a setup project and saved sessions | Accepted. Built. |
| [0008](0008-host-allow-list-guard.md) | A host allow-list guard in every test | Accepted. Built, with limits. |
| [0009](0009-self-healing-in-the-open.md) | Self-healing in the open, deterministic repair before AI repair | Accepted. Deterministic repair built; AI repair Planned. |
| [0010](0010-quality-gates-before-a-pull-request.md) | Quality gates before a pull request | Accepted. Built, except blind review. |
| [0011](0011-qe-approves-a-bot-authors.md) | The QE approves on evidence, a bot authors pull requests | Accepted. Planned. |
| [0012](0012-data-boundary.md) | Data boundary for a real application | PENDING. The owner has not decided. This record does not recommend an option. |
| [0013](0013-public-and-private-repositories.md) | Public repository for the practice app, private for a real app | Accepted. The private repository is Planned. |
| [0014](0014-typescript-6.md) | TypeScript pinned to 6.0 | Accepted. Built. |
| [0015](0015-model-tiering.md) | Model tiering for agent work | Accepted. A working practice; not enforced by code. |
| [0016](0016-one-secret-for-ci-credentials.md) | One secret holds the CI test credentials | Accepted. Built. |
| [0017](0017-fault-injection-as-a-gate.md) | Fault injection is a quality gate | Accepted. Built. |
| [0018](0018-free-discovery.md) | Free discovery is our own crawler, with no AI in it | Accepted. Built. |
