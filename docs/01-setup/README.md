# Setup: from a clean machine to the first green test

> **Status:** `Working` (index; each page states its own status)
> **Audience:** Everyone

```mermaid
flowchart LR
  M["1 Machine"] --> C["2 Clone and install"] --> T["4 First green test"]
  C -->|"you have credentials"| K["3 Credentials"] --> T
  T -.->|"if something fails"| F["5 Troubleshooting"]
```

No credentials yet? Skip page 3; public tests need none.

| Page | Purpose |
|---|---|
| [1 Set up your machine](01-machine.md) | Install git, Node.js and an editor |
| [2 Clone and install](02-clone-and-install.md) | Get a working copy |
| [3 Credentials](03-credentials.md) | Store test credentials safely |
| [4 First green test](04-first-green-test.md) | Run tests and read the report |
| [5 Troubleshooting](05-troubleshooting.md) | From the message to the fix |
| [6 Give the agents their browser](06-agent-tools.md) | Approve the tool server the planner, generator and healer agents need. Not needed to run tests |
