# T-029 — Manual Testing by the User

| | |
|---|---|
| Status | To do |
| Type | Business case — manual testing |
| Depends on | T-018 |
| Related | T-019 (real Google Drive upload and restore on the studio host) |
| References | TDR-014 (manual tests by the user, 2026-12-16); TDR-016 (restore tested before go-live); `docs/engineering/restore.md`; `docs/action-to-be-taken/` |

## WHAT — the problem

Some checks can only be done by hand by the user (Zyad), not by Pest, Vitest or Playwright: restoring a real backup over the development database, an upload to the studio owner's real Google Drive. Until now such a check stayed inside the task that built the feature, so that task couldn't be closed although its code and automated checks were done (T-018, 2026-12-16).

## WHY — why it matters, and why now

TDR-016 requires the restore to be tested before go-live, and nothing else in the task list tracks a manual test once its feature task is Done. The user decided on 2026-12-16 to close T-018 and to keep every manual test they must do in one task (TDR-014), so none is forgotten before go-live.

## HOW — how we will solve it

### Scope

In:
- Every manual test the user still has to do, one line each below, pointing to its testing plan in `docs/action-to-be-taken/`.
- Recording each result (date, pass / fail, notes) in the plan's "Results" table.

Out:
- Fixing what a manual test finds: a bug becomes a new task (plan-task).
- Automated tests: they stay in each feature task (TDR-014).

### Data changes

None.

### Steps

1. For each line in "Manual tests" below, follow its testing plan and fill its "Results" table.
2. A test that fails: tell Claude; the problem is planned as a new task (or the plan is corrected if the plan itself was wrong).
3. A later task with a manual test adds a testing plan in `docs/action-to-be-taken/` and a line below (TDR-014, tasks/README.md).
4. T-029 is Done when every line is ticked; a line added later reopens it.

### Manual tests

| # | From | Testing plan | Tests | When |
|---|---|---|---|---|
| 1 | T-018 | [T-018-testing-plan.md](../../action-to-be-taken/T-018-testing-plan.md) | 1 – 4: restore in development, the backup command and its result, the schedule, local copies | Now, in development (Herd) |
| 2 | T-018 | [T-018-testing-plan.md](../../action-to-be-taken/T-018-testing-plan.md) | 5: real upload to the owner's Google Drive | When the owner's Google credentials are set (T-019) |

## Decisions taken while planning

- **Manual tests move out of feature tasks into T-029**, with a testing plan in `docs/action-to-be-taken/` — decided with the user on 2026-12-16; recorded in TDR-014 and tasks/README.md. T-018 was closed on that basis.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] T-018 tests 1 – 4 done in development, results recorded; the restore (test 1) passed.
- [ ] T-018 test 5 done with the owner's real Google Drive, result recorded.
- [ ] Every failure found has its own task.
- [ ] Definition of Done (tasks/README.md) met.
