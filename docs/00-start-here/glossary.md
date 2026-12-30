# Glossary: the words used in this handbook

> **Status:** `Working` (words for parts that are not built yet are marked "Planned")
> **Audience:** Everyone
> **Time:** look up as needed

```mermaid
flowchart LR
  Story["Story"] --> AC["Acceptance criteria"] --> G["Gherkin scenario"] --> T["Test"] --> PR["Pull request"] --> CI["CI checks"]
```

**In short:** short explanations for people who test manually and are new to automation. The diagram shows how the main words connect.

## Testing words

| Term | Meaning |
|---|---|
| Story | A short description of something a user wants to do, and why. |
| Acceptance criterion | One numbered, checkable statement that must be true for the story to be done. |
| Gherkin | A plain-language format for test cases using `Given`, `When`, `Then`. Here it is the specification; it does not run by itself. |
| Scenario | One Gherkin example of one behaviour. |
| Test case | Steps and expected results. In this repository the automated form is a test. |
| Assertion | A line in a test that checks something and fails the test if it is wrong. |
| Smoke test | A small, quick set of tests that shows the application basically works. |
| Regression test | A test that checks that something which worked before still works. |
| Negative test | A test that checks the application refuses something it should refuse. |
| Flaky test | A test that sometimes passes and sometimes fails with no change to the code. |
| Quarantine | Setting a flaky test aside, with an owner and a deadline, so it does not hide real failures. Planned process. |
| Retry | Running a failed test again automatically. In CI this repository retries once, and still fails a test that passed only on retry. |

## Automation words

| Term | Meaning |
|---|---|
| Playwright | The tool that drives the browser and runs the tests. |
| TypeScript | The programming language used here: JavaScript with types. |
| Spec file | A file with tests. Names end in `.spec.ts`. |
| Locator | A description of how to find an element on a page, for example "the button named Login". |
| Test id | A special attribute added to an element for testing. This app uses `data-test`. |
| CSS selector, XPath | Ways to find elements by the page's internal structure. They break easily. |
| Page object | A class that holds the locators and actions for one page. |
| Component (page component) | The same idea for a part of a page that appears in several places. |
| Fixture | A prepared thing a test asks for by name, such as a page object. Playwright creates it before the test and cleans it up after. |
| Option fixture | A fixture that is a setting, given a value in the configuration file. |
| Auto fixture | A fixture that runs for every test, even if the test does not ask for it. |
| Web-first assertion | An assertion that waits and tries again until it passes or times out. |
| Tag | A label on a test. `@US-001-AC2` links the test to criterion 2 of story US-001. |
| `test.step` | A named step inside a test; the name appears in the report. |
| Triage | Deciding the cause of a failure and the next action. |
| Headless | The browser runs without a window. |
| Project (Playwright) | A named group of tests with its own settings, for example `public`. |
| Setup project | A project that runs first to prepare something, here signing in. |
| Storage state | A file with the browser's cookies and local data, so a test can start already signed in. Treat it like a password. |
| Trace | A recording of a test run that you can replay step by step. It can contain what was typed. |
| Accessibility tree | The page as a screen reader sees it: elements with their roles and names. User-facing locators use it. |
| Report | The web page that shows which tests passed or failed, and why. |

## Words about this repository

| Term | Meaning |
|---|---|
| Shell | The reusable part that does not know which application is tested. |
| App pack | Everything specific to one application. |
| App profile | `app.profile.ts`: the address, allowed hosts, user types and test id of one application. |
| Host guard | A fixture that blocks the browser from talking to hosts that are not on the allow-list. |
| Gate | An automatic check that must pass before work moves on. |
| Agent | An AI coding assistant that can read files, run commands and edit code. |
| Fault | A deliberate defect switched on inside the test browser. |
| Fault check | A gate that proves tests fail when the behaviour they check is broken. |
| Survivor | A test that still passed while its fault was on. |
| Traceability | The links between criteria, scenarios and tests. |
| Evidence report | `.automan/evidence.md`: the gate results in one page for the reviewer. |
| Fingerprint | What was recorded about an element while its locator worked; used for healing. |
| Baseline (healing) | The list of all elements that were on a page when its locators worked. None of them can be proposed as a repair for another element. |
| State fixture | A fixture that brings the application to a starting point, such as a cart with one product. |
| `fillSecret` | A helper that types a password without the value showing in the report step list. |
| Skill | A written procedure that an AI agent follows. |
| Self-healing | Proposing a fix when a locator no longer matches, as a change a person reviews. |
| Ontology, application tree | Files in `knowledge/<app>/` describing the app's concepts, pages and elements, with recorded evidence. |
| Drift | The application no longer matches what was recorded. |

## Working-together words

| Term | Meaning |
|---|---|
| Repository (repo) | The folder of files with its full change history. |
| Clone | Your own copy of a repository on your machine. |
| Branch | A separate line of changes. |
| Commit | One saved set of changes. |
| Pull request (PR) | A request to add a branch's changes to the main branch, where others review it. |
| CI (continuous integration) | A server that runs the checks automatically. Here it is GitHub Actions. |
| Artifact | A file that CI saves after a run, such as the report. |
| Lint | A tool that finds bad patterns in code without running it. |
| Type check | A check that values are used with the right types, without running the code. |
| npm | The tool that installs the project's packages and runs its scripts. |
| Environment variable | A named value given to a program from outside, such as a password. |
| Secret | A value that must not be public. GitHub stores secrets for CI. |
