# Explore and map: record what the application shows

> **Status:** `Working`. The practice app has 31 recorded states on 10 pages. Free discovery finds nothing that the map lacks.
> **Audience:** Agent | QE
> **Time:** not measured yet

```mermaid
flowchart LR
  A["Agent or QE looks at the app"] --> P["explore.plan.yaml: how to reach each state"]
  D["npm run discover: uses every control it finds"] --> G["Findings: states and results the plan lacks"]
  G --> P
  G --> R["discovery.review.yaml: accepted, with a reason"]
  P --> X["npm run explore"]
  X --> E["evidence: accessibility snapshots"]
  E --> T["app-tree.yaml and ontology.yaml"]
  T --> K["npm run knowledge:check"]
  R --> K
```

**In short:** a person or an agent writes down how to reach each page. A tool repeats the visit the same way every time. A second tool, **free discovery**, uses the application on its own and reports what the first list missed. Every entry in the map points at recorded evidence.

## Purpose

Tests must be written from what the application really shows, not from guesses. A **state** is one way a page can look, for example the sign-in page with an error. The **accessibility tree** is the page as a screen reader sees it: roles and names. The **application tree** lists pages and elements. The **ontology** lists business concepts and rules.

## Prerequisites

- A working setup, see [first green test](../01-setup/04-first-green-test.md).
- For signed-in states: a [credentials file](../01-setup/03-credentials.md) and a saved session.

## Steps

1. Add each new state to [`explore.plan.yaml`](../../knowledge/saucedemo/explore.plan.yaml): an id, the state it starts `from`, and the steps to reach it.

2. Record the evidence. This rewrites files under `knowledge/`.

   ```bash
   npm run explore
   ```

   **Expected:** `Recorded 31 of 31 state(s) into knowledge/saucedemo/evidence` (the message comes from the code; not run while writing). A state that needs a missing session is listed as `skipped`.

   The explorer waits for the page to **settle** before it records: two reads of the address and the accessibility tree must agree, and the page must not show a busy indicator (a progress bar, a status that says loading, or `aria-busy`). A page that changes in the browser fires no load event, and 3 of the 22 states were first captured halfway through a change. A saved session older than the profile's `sessionMaxAgeMinutes` is renewed first.

3. Update [`app-tree.yaml`](../../knowledge/saucedemo/app-tree.yaml) and [`ontology.yaml`](../../knowledge/saucedemo/ontology.yaml). Mark a rule `assumed` if you did not see it.

4. Check that the map is backed by evidence.

   ```bash
   npm run knowledge:check
   ```

   **Expected:** `Knowledge check for "saucedemo": 31 recorded state(s), test id coverage 100% (855/855).`, a line starting `free discovery:`, then `Knowledge check passed.` Lines starting `note:` are gaps to look at; they do not fail the check unless you add `-- --strict`.

5. Redraw the diagrams from the data. They are in [docs/generated](../generated/saucedemo/app-tree.md).

   ```bash
   npm run diagrams
   ```

   **Expected:** the files under `docs/generated/` match the data (not run while writing).

## Free discovery: find what the list missed

Free discovery starts at the sign-in page and at the first signed-in page. In every state it clicks each button and link, chooses each option, and submits each form empty, complete, and with one field left out in turn. It uses no AI, so two runs on an unchanged application write the same file. The reasons are in [decision 0018](../decisions/0018-free-discovery.md).

**Safety first.** It uses what it finds. Requests to other hosts are blocked and links that leave the application are listed, not followed. For an application with real data, first list every control that must never be used in the app profile:

```ts
discovery: { avoid: ['button "Delete', 'button "Pay'] }
```

1. Run it. On the practice app this takes about 95 seconds.

   ```bash
   npm run discover
   ```

   **Expected:**

   ```text
   35 state(s): 19 already in the explore plan, 16 accepted, 0 new
   168 action(s): 0 with an unrecorded result, 0 failed
   in the plan but not reached by discovery: login-error-direct-access, signed-out, inventory-after-sign-out
   ```

2. For each `new state`, the output prints the steps that reach it. Either add it to `explore.plan.yaml` and to the map (steps 1 to 4 above), or accept it in [`discovery.review.yaml`](../../knowledge/saucedemo/discovery.review.yaml) with a reason. Accept only what is truly a repeat of something recorded.

3. Run `npm run discover` and `npm run knowledge:check` again. The `free discovery:` line should read `0 new, 0 unrecorded result(s)`.

How to read the words:

| Word | Meaning |
|---|---|
| State | An address plus the set of controls, headings and alerts on the page. Data in repeated rows or cards is ignored, so a list of ten and a list of twelve are one state. |
| Unrecorded result | An action that changed the content but not the state, such as sorting, and whose result is in no evidence file. |
| Accepted | A menu or dialog already explored over another page, or a finding accepted in the review file. |
| In the plan but not reached | States that need knowledge the crawler does not have, such as typing an address by hand. They show what the plan adds. |

What it found on the practice app the first time: three pages nobody had mapped (the Dynamic Catalog), checkout that can be finished with an empty cart, and adding a second product, which the ontology had only assumed.

What it cannot do: reach states that need real knowledge (a valid code, a second user, an upload), see a control that is only a picture, or judge whether what it found is correct.

## Visual review: a second pair of eyes (optional)

The explorer and free discovery read the accessibility tree. A **vision model** looks at a screenshot instead. `visual:review` shows every recorded state to a model running on this machine and writes two lists per state: things it sees that are not in the recorded page, and rules the screen suggests. It needs [Ollama](https://ollama.com) or another OpenAI-compatible server on this machine, with a vision model loaded. It refuses a server anywhere else, so no screenshot leaves the machine.

```bash
VISION_MODEL=fara15-4b npm run visual:review
```

**Expected:** one line per state, then `Visual review: 31 state(s), 99 thing(s) to look at, 156 rule hint(s). Report: .automan/visual-review.md`. The numbers change from run to run. It took 8 minutes on a 24 GB laptop.

Read the report as a checklist from a junior colleague with good eyes and no knowledge of the product:

1. For each rule hint, ask: is it in [`ontology.yaml`](../../knowledge/saucedemo/ontology.yaml)? If not, is it true? Check in the application, then add the rule with evidence, or drop the hint.
2. For each thing "not found in the recorded page", look at the screenshot in `.automan/visual/`. Most are icons the map holds under another name. A real one is a control the explorer cannot see, and a finding for the developers too: a screen reader cannot see it either.
3. Never copy a hint into the map unchecked. The model misreads text now and then.

The report is not committed and is not a gate. The measurements and the reasons are in [decision 0005](../decisions/0005-fara-as-second-explorer.md).

## Check

```bash
npm run knowledge:drift
```

**Expected:** `No drift: 31 state(s) match the committed evidence.` (the count is from the recorded evidence; this command was not run while writing)

## If it fails

| Symptom | Cause | Fix |
|---|---|---|
| `skipped <state>: no saved session for user "..."` | The state needs sign-in | See [session runbook](../05-runbooks/expired-or-missing-session.md) |
| `... not in the accessibility snapshot of "..."` | The tree names something the app does not show | Correct the tree |
| `Drift in N file(s):` | The app changed | See [knowledge drift](../05-runbooks/knowledge-drift.md) |
| `note: discovery: state ... is in neither the explore plan nor discovery.review.yaml` | Free discovery found a state the map lacks | Record it or accept it, see above |
| `stopped at the limit of 60 states` | The application is larger than the default limit, or a shared menu is not seen as one | Raise `discovery.maxStates`, or accept the repeats by rule in the review file |
| `Page did not settle within 10000 ms` | A page keeps changing or keeps showing a busy indicator | Look at the page; a spinner that never ends is a finding |
| `note: ontology: rule BR-NNN is in no story` | A business rule that no story covers | Draft a story for it, or leave the note as a known gap |

## Done when

- Every state the story touches is in the plan and the tree, and both checks above pass.
- Free discovery reports no new state and no unrecorded result.

**Related:** [runbook: knowledge drift](../05-runbooks/knowledge-drift.md), [porting: explore and map](../07-porting/04-explore-and-map.md).
