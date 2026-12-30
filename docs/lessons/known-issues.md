# Known issues: open problems and how to work around them

> **Status:** `Working` for the list. Every proposed fix in it is `Planned`: none is built.
> **Audience:** Everyone

```mermaid
flowchart LR
  P["Problem seen"] --> R["Row in this table"] --> W["Use the workaround"] --> F["Fix built: remove the row"]
```

**In short:** these problems are open today. Read them before you trust a green result.

| Issue | Effect | Workaround | Proposed fix |
|---|---|---|---|
| The `.automan/` folder is shared by all app packs | Two apps run at the same time mix their reports | Run one command at a time in one folder | Write to one folder per app |
| "No secrets in artifacts" reports passed when no password variable is set | Nothing was searched, but the gate is green | Read the detail column; run the scan where the credentials are loaded | Report "not checked" instead of passed |
| User names are typed with `fill` and the secret scan does not search for them | A private user name can appear in reports and traces | Check reports from signed-in runs before you share them | Treat private user names like passwords: type and scan them the same way |
| A fault can break more tests than the criteria it names | Collateral failures are not reported by the fault check | Run `FAULT=<id> npm run test:public` to see every failing public test | List failures outside the named criteria in the fault report |
| The practice app prints its shared password on its own sign-in page | Any failed test on that page puts the password in Playwright's error context. `npm run scan:artifacts` then fails and deletes the report folders. This is correct, but the evidence of sign-in-page failures is lost | Read the terminal output; rerun the one test locally and do not share the files | Keep page text on the redaction list out of error files |
| Playwright's page snapshot on failure includes password field values | A failure while the field is filled can capture the password | `LoginPage.signIn` empties the field after the click. A failure of the click itself can still capture it. Scan before sharing | Clear the field in the shell, also when the click fails |
| The healer rewrites only `this.x = page...` lines in the registered file | Locators scoped to a component root, and locators in a shared base class (`ProductListPage`), are checked but not rewritten by `--apply` | Edit the file by hand | Rewrite scoped and inherited locators |
| Locators built by a method (one per product) and locators matching several elements have no fingerprint | The healer and the Locators gate do not check them | The tests that use them are the check | Fingerprint an example element |
| A test run does not refresh a session in the middle | A run longer than the app's session (10 minutes here) could fail signed-in tests (not observed) | Keep runs short, or split them | Sign in again during long runs |
| A proposed repair can contain data, for example the name `Cart, 1 items` | The locator breaks when the data changes | Review the name before you merge | Prefer the test id when a name contains numbers |
| The planner, generator and healer agents have never run in the pipeline | US-005 was planned from recorded evidence and written by the main agent, so the fully agent-driven route is unproven | Approve the tool server ([setup page](../01-setup/06-agent-tools.md)), then run the next story in a new session | Run one story with the agents and record the result |
| `npm run heal` ignores `FAULT` | You cannot use a fault to try the healer on a broken page | Use `npm run test:heal`, or change a locator by hand and undo it | Apply the fault when the healer opens a page, or refuse the variable |
| A base URL with a sub-path is not supported | Paths that start with `/` go to the host root | Use an environment at a host root | Join page paths to the base path |
| The saved session does not include `sessionStorage` | An app that keeps its session there is signed out in later tests | Record it as a porting blocker | Save and restore `sessionStorage` in the setup and fixtures |
| The generated Playwright healer agent's own instructions allow `test.fixme()` and changed assertions | An agent following them breaks the project rules | State the project rules each time you start it, and review its changes; the Protected assertions gate is the backstop | Add the rules to the agent file again after each regeneration, with a check |
| On a push to `main`, CI compares `main` with itself | The Protected assertions gate has nothing to compare there | Make changes through pull requests | Use the commit before the push as the base |
| Magentic-UI with two models does not delegate | The two-model mode is not usable; see the [trial notes](local-vision-agents-trial.md) | Use the browser-only mode | Diagnose the orchestrator's tool-call format and thinking mode |
| Time and cost per story are not measured | No figure for savings can be given | Use the [cost model](../cost/cost-model.md) examples only as examples | Run approved stories through the pipeline and keep the run records |

## Related

[Lessons](README.md), [run the gates](../03-stages/07-gates.md), [CI today](../06-pipelines/ci-today.md).
