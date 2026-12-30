# Trial: Fara and Magentic-UI on one laptop

> **Status:** `Working` for the parts marked so below. First trial, small sample.
> **Audience:** Engineering lead, anyone evaluating vision agents
> **Date:** 2026-12-30

```mermaid
flowchart LR
  T["Task in plain words"] --> O["Orchestrator model<br>MagenticBrain, 4-bit"]
  O -->|"browse"| F["Browser-use model<br>Fara1.5-4B, 4-bit"]
  F -->|"screenshots in, clicks out"| B["Browser inside a QEMU sandbox"]
  B --> A["Practice app"]
  G["Host allow-list"] -.-> B
```

**In short:** the vision agent runs fully on a 24 GB Apple Silicon laptop, with nothing sent to a cloud model. The browser-only mode works end to end. The two-model mode starts and runs, but the orchestrator did not hand work to the browser agent, so it is not usable yet.

## What was tried

| Setup | Result | Time | Notes |
|---|---|---|---|
| `fara-cli` + Fara1.5-4B (Q4, Ollama) | **Worked.** Clicked the right button from a screenshot and read back the exact error message. | 3 model calls, about 40 s (first call 15 s, then about 7 s each) | Run through `tools/fara/guarded_fara.py`, which blocks every host that is not on the allow-list |
| Magentic-UI, browser-only mode, same model | **Worked.** Same task, correct answer, with a replayable recording in the interface. | Under 1 minute | Browser runs inside the Quicksand QEMU sandbox |
| Magentic-UI, both models (MagenticBrain 4-bit on MLX + Fara) | **Did not work.** The run ended with "Task complete." and no browsing. | About 30 s | The orchestrator answered 3 calls and never delegated. MagenticBrain itself answers tool calls correctly when asked directly (8 s). |

All three used the public sign-in page only. No signed-in page has been tried with a vision agent yet.

## What it took to run

- Python 3.12 environments made with `uv`, one for `fara-cli` and one for Magentic-UI, because they pin different Playwright versions.
- Models: community conversions, not Microsoft's own files. Fara1.5-4B GGUF (about 3.6 GB) through Ollama, with the context length raised to 16384. MagenticBrain 4-bit (about 8.5 GB) through `mlx_lm.server`.
- Magentic-UI downloads about 1.1 GB of sandbox images on first start. The sandbox VM was given 4 GB.
- **Version clash:** Magentic-UI 0.2.2 fails with the newest OpenAI client (`Invalid timeout ... httpx2.Timeout`). Pinning `openai==2.46.0`, the newest release from before Magentic-UI 0.2.2 was published, fixed it.
- Memory: with both models and the sandbox loaded, free memory dropped to 18%. It worked, but there is little room left.

## What we learned

| Lesson | Kind | Turned into |
|---|---|---|
| A vision agent needs a host allow-list of its own; its tools do not offer one. | general | `tools/fara/guarded_fara.py` |
| Fara gives pixel clicks and a text answer, not locators. It can confirm what a user sees; it cannot write a page object. | general | Decision 0005: second explorer only |
| Small quantized models were accurate on a simple page. This says nothing yet about dense pages. | app-only | Next trial: catalogue and checkout pages |
| Research tools drift: pin dependency versions by release date when a prototype breaks. | general | Pin recorded above; to be scripted |

## Open questions

1. Why the orchestrator does not delegate. Suspects: thinking mode, or the tool-call format expected from a vLLM server with the `hermes` parser, which `mlx_lm.server` may not match.
2. Accuracy and speed of the 9B model, and on dense pages.
3. How to start a vision agent already signed in, so it never handles a password.
4. Whether its trajectory can be compared automatically with the application tree.
