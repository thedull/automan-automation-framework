# Pipelines: running the tests in CI and after deployment

> **Status:** `Working` for [CI today](ci-today.md); the other pages are `Planned` (each page states its own status)
> **Audience:** Developer and Lead

```mermaid
flowchart LR
  N["CI today"] --> W["When to run what"] --> J["Join an existing build"] --> R["Roll out"]
```

| Page | Purpose |
|---|---|
| [CI today](ci-today.md) | What the current workflow does |
| [When to run what](when-to-run-what.md) | Which tests run at each moment |
| [Join an existing build](joining-an-existing-build.md) | Run the tests after your application deploys |
| [Roll out](rollout.md) | Make the tests block without losing trust |
