# T-028 — Pull Request Description Template

| | |
|---|---|
| Status | In progress |
| Type | Feature — foundation |
| Depends on | T-002 |
| Related | T-027 (CI checks the template's checklist refers to) |
| References | TDR-019 ("Pull request description template"); tasks/README.md (spec-driven rules, Definition of Done); TDR-014, TDR-015 (the checks) |

## WHAT — the problem

Pull requests have no description template (there is no `.github/pull_request_template.md`), so each PR description is written from scratch and nothing asks for the task, the spec changes or the checks that the project's rules require (TDR-019 Context).

## WHY — why it matters, and why now

The project is spec-driven: every task names its task ID, updates its specs and meets the Definition of Done (tasks/README.md). A reviewer can only see that from the PR if the description says it in the same place every time. The user asked for the template on 2026-12-13, together with the CI checks (T-027).

## HOW — how we will solve it

### Scope

In:
- `.github/pull_request_template.md` with the four sections of TDR-019.

Out:
- CI checks and branch protection (T-027).

### Data changes

None.

### Steps

1. Create `.github/pull_request_template.md` with these sections, in this order (TDR-019):
   1. **Task and summary** — the task link (`[T-XXX](docs/engineering/tasks/T-XXX-….md)`) and a short summary of what the PR changes.
   2. **Specs updated** — the PRD, TDR and engineering documents changed, with decision IDs, or "None".
   3. **Checks and Definition of Done** — tick boxes for `composer check`, `npm run build`, `npm run test:e2e`, and one tick box per item of the Definition of Done in `docs/engineering/tasks/README.md` (items 1–7, worded as there).
   4. **Screenshots** — for PRs that change a screen; otherwise "None".
2. Each section has a short hint (an HTML comment) saying what to write, so the rendered PR shows only the content.
3. **Tests:** ~~open a PR and confirm GitHub pre-fills its description with the template.~~ **Changed (2026-12-13):** before merging, check the file path and how it renders; after merging, the first new PR confirms the pre-filled description (decided with the user).

## Decisions taken while planning

- Separate task from the CI checks (T-027) — decided with the user on 2026-12-13.
- Sections: task and summary, specs updated, checks and Definition of Done, screenshots — decided with the user on 2026-12-13; recorded in TDR-019.

**Decided while building (2026-12-13, with the user):** GitHub only uses a pull request template that is already on the default branch (`main`), so this task's own PR can't show it pre-filled. Step 3 is therefore split: before merging, check that the file is at GitHub's path (`.github/pull_request_template.md`) and renders correctly; after merging, the first new PR confirms the description is pre-filled.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] `.github/pull_request_template.md` exists with the four sections of TDR-019, in order.
- [x] Its Definition of Done tick boxes match the items in `docs/engineering/tasks/README.md`.
- [ ] ~~A new PR's description is pre-filled with the template — checked on the PR for this task.~~ **Changed (2026-12-13):** the file is at `.github/pull_request_template.md` and renders correctly; the first PR opened after merging confirms the pre-filled description (decided with the user).
- [ ] Definition of Done (tasks/README.md) met.
