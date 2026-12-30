# Porting checklist

> **Status:** `Working` as a manual list. Details are in the [porting pages](README.md).

**Before you start**

- [ ] Test environment (never production) and every host are written down
- [ ] Only made-up data
- [ ] [Data boundary](../decisions/0012-data-boundary.md) decided and allows it (now `PENDING`)
- [ ] Private repository for a real application
- [ ] A person created the test accounts and the credentials file

**App pack**

- [ ] `npm run new-app -- NAME`, then `export APP=NAME`
- [ ] `app.profile.ts` filled; names added to `.env.example`
- [ ] `npm run doctor` and `npm run test:public` pass

**Sign-in and map**

- [ ] `sign-in.page.ts` has real locators; `auth.setup.ts` proves a signed-in state
- [ ] Session saved
- [ ] How long does a session last? `sessionMaxAgeMinutes` set if it can expire within a working day
- [ ] `npm run explore` twice, no change the second time
- [ ] `discovery.avoid` lists every control that must not be used, confirmed by a person
- [ ] `npm run discover`: every finding recorded or accepted with a reason
- [ ] App tree and ontology have no placeholders; `npm run knowledge:check` passes

**First story**

- [ ] Story approved by a person
- [ ] Tests tagged; faults added; `npm run trace` and `npm run test:faults` pass
- [ ] `npm run gates -- --story US-001` run

**Report**

- [ ] `npm run shell:check` passes
- [ ] Readiness report written: times, blockers, shell changes, not verified
