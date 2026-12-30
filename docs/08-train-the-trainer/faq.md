# FAQ: questions manual testers ask

> **Status:** `Working` (answers describe the repository today; planned parts are marked)
> **Audience:** QE and Trainer
> **Time:** look up as needed

```mermaid
flowchart LR
  Q["A doubt"] --> A["Short answer"] --> P["Lesson or runbook"]
```

**In short:** plain answers. New words are in the [glossary](../00-start-here/glossary.md).

### Why not record and replay?

A recorder copies your clicks. It usually does not know what you were checking, it repeats the same steps in many places, and it can pick fragile element descriptions. Here the page knowledge is in one place (page objects) and the checks are written from your criteria.

### Why did my test pass when the application was broken?

The test did not check the broken part. For example, it checked that a message appears but not its words. The [fault check](../02-onboarding/06-prove-a-test-can-fail.md) finds this.

### What is a fixture?

A prepared thing that a test asks for by name, for example the sign-in page. Playwright creates it before the test and cleans it up afterwards.

### Can I trust tests written by an AI?

Not because an AI wrote them. Trust what you can check: the expected results match your criteria, each test fails when the behaviour is broken, nothing was removed to get green, and the report says what was not tested.

### Do I have to learn to program?

You need to read tests and make small changes. The path teaches that. Writing large code is not required for reviewing.

### Will automation replace manual testing?

No. Tests check what someone wrote down. Exploring, noticing strange things and judging risk stay with you.

### What does a green result mean?

The written checks passed, in the browser used, at that time. Nothing more. Read pending criteria and warnings.

### A test failed. Is it a bug?

Maybe. It can also be a changed interface, data or environment, timing, or an intended change. See [stage 7](../02-onboarding/07-when-something-breaks.md).

### What is a flaky test, and can I just run it again?

A test that passes and fails with no change. Running again hides the problem. See the [flaky test runbook](../05-runbooks/flaky-test.md). In CI a test is retried once, and a test that passes only on retry still fails the run.

### Does self-healing change my tests silently?

No. `npm run heal` proposes a change. `npm run heal -- --apply` writes it into a page object. A person reviews it. Checks and stories are not changed.

### Are the catalogue and checkout tested?

Yes. The catalogue, cart and checkout are automated (stories US-002 to US-004) and need the credentials file. Sign-out (US-005) is not automated yet: it is held for the first run of the agent pipeline, after a person approves the story. The lessons themselves use only the sign-in page, so no password is needed.

### Where do passwords go?

In one private file outside the repository, which you create yourself. Never into a chat, a test or a commit. See [credentials](../01-setup/03-credentials.md).

### Can a report leak a password?

It can. Passwords are typed with a helper that keeps them out of the report's step list, and CI scans the files before uploading them. Traces and failure snapshots can still hold typed values, and the scan does not search for user names, so check files from signed-in runs before you share them.

### Why Gherkin, if it does not run?

It is the specification in words that everyone can read. The test is written separately and tagged with the criterion. `npm run trace` checks the link.

### Why can I not test the production site?

Tests create actions and data, and an agent sees the screens. A host guard blocks sites that are not on the application's allowed list. Use only a test environment with made-up data.

### How do I know which tests cover my criterion?

```bash
npm run trace
```

The table lists each criterion with its tests.

### Why does my test take 30 seconds to fail?

It waits for something that never appears, up to the time limit of the test. Read the line that says what it was waiting for.

### Can I use this for our own application?

The shell is meant for that. See [porting](../07-porting/README.md). Ask first what data an AI agent may see; that decision is [still open](../decisions/0012-data-boundary.md).
