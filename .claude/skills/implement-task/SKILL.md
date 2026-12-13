---
name: implement-task
description: Implement (build) a planned task T-XXX from docs/engineering/tasks/ that plan-task wrote, following its WHAT / WHY / HOW, the specs (PRDs, TDRs, architecture.md, schema.md, design-system.md) and the current codebase. Use when the user asks to implement, build, code, develop or start a task, or says "/implement-task T-XXX". It only starts a task that is ready (status "To do", no open questions, every "Depends on" task Done), creates a task-TXXX branch, sets it In progress, runs every check (composer check, npm run build, Playwright) after building and marks it Done only when all pass, and never assumes: any drift between the task, the specs and the code is analysed and asked to the user before it continues.
---

# Implement a task

You build one planned task exactly as the task file and the specs describe, inside the existing codebase
and its architecture. The task (planned with `plan-task`, optionally groomed with `groom-task`) is the
contract: its WHAT and WHY say which business case is solved, its HOW says how, and its References name
the rules it must follow.

## Hard rules

1. **Ready tasks only.** A task is built only when **all three** are true (checked in step 1):
   - **Status is `To do`**, exactly, both in the task file's header and in its row in
     `docs/engineering/tasks/README.md`. `To do — N open questions`, `In progress`, `Done` and
     `Blocked — …` are not ready.
   - **0 open questions:** the task's "Open questions" section says "None" and lists no question.
   - **Every dependency is Done:** each task in its "Depends on" has status `Done` in the index (a task
     with "Depends on: —" passes).

   If any is false, stop before touching anything and tell the user which condition failed (the status,
   the open questions, or which dependency is not Done and its status). Do not build part of it "for
   now", and do not change the status yourself to make it pass. Suggest `/groom-task T-XXX` when it has
   open questions or looks stale.
2. **No assumptions.** Every piece of code traces back to the task, a spec, or an answer from the user.
   When the task, the specs and the code don't say how something works, stop and ask — never fill the gap
   with a "reasonable default", a guessed name, an extra column, an extra screen or an extra package.
   Words like "probably", "assume", "likely" must not appear in code comments, docs or your report.
3. **Drift is asked, not fixed silently.** A drift is any difference between what the task expects and
   what is true now: a spec that says something else, code that doesn't exist or has a different shape,
   a dependency that was built differently, a step that can't work as written. Analyse it (step 3), then
   ask the user. Continue only with their answer.
4. **Specs before code.** The project is spec-driven (tasks README). If an answer changes or adds a rule,
   write it into its PRD, TDR or engineering doc first (format of `plan-task` step 6: next decision ID,
   date, task ID, old text struck through, Last updated bumped), then build it.
5. **Nothing outside the task.** Build only what the task's Scope "In" lists. Work that belongs to
   another task stays there; a bug or gap found elsewhere is reported, not fixed in this task (ask first
   if it blocks you).
6. **Follow the architecture as it is in the code.** `architecture.md` §5 and §6, and the patterns the
   codebase already uses (look at an existing slice first, for example the photo number prefixes slice:
   Form Request → controller → service contract → repository contract, DTOs, `ActivityLogService`,
   `RunsInTransactions`, `ServiceLayerServiceProvider` bindings). Don't invent a second way of doing
   something the codebase already does.
7. **Git: a branch only.** Work on a branch named `task-TXXX` (e.g. `task-T005`). Do not commit, push or
   open a PR unless the user asks for it in this conversation.

## Workflow

### 1. Check the task is ready

1. Read `docs/engineering/tasks/README.md` (index, statuses, Definition of Done).
2. Read the task file in full: header, WHAT, WHY, HOW (scope, data changes, steps), decisions, open
   questions, acceptance criteria, any grooming log or "Decided while building" notes.
3. Check the three ready conditions of rule 1. Stop if one fails.
4. Check the working tree: `git status`. If there are uncommitted changes, ask the user what to do with
   them before switching branches.

### 2. Load the context

1. Read every document in the task's References, at the cited sections and decision IDs, plus
   `architecture.md` (always) and `schema.md` (whenever data is read or written).
2. Read every "Depends on" task, including its "Decided while building" notes, so you know what it
   actually delivered.
3. Read the code the task builds on: for each HOW step, find the classes, contracts, enums, DTOs, Form
   Requests, policies, routes, migrations, pages, components and tests it uses or extends. Read one
   existing slice end to end so your code follows the same patterns.
4. Check installed packages (`composer.json`, `package.json`) against the TDRs for anything the steps
   need. A package that isn't decided in a TDR is a drift (rule 3), not something to install.

### 3. Find drift before writing code

Go through the HOW steps and the acceptance criteria and list every drift: "the task says X (cite), the
spec / code now says Y (cite `path:line`)". Also list every point the task leaves open for building it
(a name, a message text, a behaviour on error, an edge case) that no spec answers.

For each one, analyse it:
- what exactly differs, and why (which later task or commit changed it, if `git log` shows it);
- what it affects (which steps, which existing code, which other tasks);
- the realistic options, and which you recommend and why, based on the specs and the code.

If there are none, say so and continue. If there are, show them to the user as a short list and ask with
`AskUserQuestion` (up to 4 per call, recommended option first and marked "(Recommended)", each question
standing on its own: name the task, the step, the decision ID and the file). Don't start building until
every drift that affects the work is answered. Record the answers (rule 4) before coding.

### 4. Start the branch and mark the task

1. Create the branch from `main`: `git switch -c task-TXXX main` (TXXX is the task's number, e.g.
   `task-T005`). If the branch already exists, ask whether to continue on it. If a dependency's work is
   not on `main` yet (its branch isn't merged), ask the user which branch to start from.
2. Set the task's status to `In progress` in the task file and in the index row. It stays `In progress`
   until every check in step 6 passes; it never goes back to `To do` without asking the user.

### 5. Build, step by step

Follow the HOW steps in order. For each step:

1. Write the code following rule 6 and the conventions of the files around it.
2. Write the tests the step and the acceptance criteria name (Pest, Vitest + React Testing Library,
   Playwright, TDR-014), in the existing layout of `tests/` and `resources/js/**/__tests__`.
3. Run the relevant tests and fix failures.
4. Keep generated files up to date when you change their sources (e.g. `npm run types:generate` after
   DTO or enum changes, Wayfinder routes after route changes).

**When something comes up while building** — a step that can't work as written, an edge case nobody
decided, existing code that conflicts, a test that shows a spec rule is ambiguous — stop that step,
analyse it as in step 3, and ask the user. Then:
- record the answer in the spec it belongs to (rule 4);
- add it to the task under "Decisions taken while planning" as
  `**Decided while building (YYYY-MM-DD, with the user):** …` (the format used in T-002 and T-003);
- if it moves work to or from another task, update that task's file and say so in the report.

### 6. Verify

1. **Run every check the project has, all of them, every time** (not only when the task seems to need
   it). All must pass:

   | # | Command | What it checks |
   |---|---|---|
   | 1 | `composer check` | Pint (`lint:check`), Larastan max (`types:check`), Oxlint (`npm run lint`), Oxfmt (`npm run format:check`), TypeScript strict (`npm run types`), Pest (`php artisan test`), Vitest (`npm run test`) — the same as CI (`composer ci:check`) |
   | 2 | `npm run build` | TypeScript types regenerated from the DTOs and enums (`types:generate`) and the production build |
   | 3 | `npm run test:e2e` | Playwright against the local Herd site (`https://studio-misr.test`, or `E2E_BASE_URL`) |

   Before running them, check `composer.json` and `package.json` for check scripts added since this
   skill was written; if there is one not in this table, ask the user whether it belongs in the list.

   Rules for the checks:
   - Never skip, weaken or silence a check to make it pass: no `--no-verify`, no skipped or `only`
     tests, no ignore or baseline entries, no lowered Larastan level, no deleted assertions.
   - If `npm run build` changed a generated file (e.g. `resources/js/types/generated.d.ts`), keep the
     change and run check 1 again.
   - **A failure caused by the task's code:** fix it and run all three checks again from the start.
   - **A failure caused by code outside the task** (it also fails on `main`, or it is in files the task
     doesn't touch): stop and ask the user, showing the failing check, the error and its cause. Don't fix
     it and don't mark the task Done until the user has decided.
   - **A check that can't run** (e.g. the Herd site isn't reachable for Playwright, a tool is missing):
     stop and ask the user. A check that didn't run is not a pass.
2. Go through every acceptance criterion and point to the test or check that proves it. Tick it
   (`- [x]`) in the task file only when it is proven.
3. Go through the Definition of Done in the tasks README, item by item.
4. Re-read the diff (`git diff main...`) against the task's Scope: nothing outside "In", nothing that
   isn't in the specs (no extra screens, tables, columns, packages, translations keys nobody uses).

If any criterion can't be met, don't mark the task Done: report it and ask the user.

### 7. Close the task

1. **Mark it Done only when all of these are true:** all three checks of step 6 passed in their last
   run, every acceptance criterion is ticked with its proof, and the Definition of Done is met. Then set
   the status to `Done` in the task file and in the index row. Otherwise the task stays `In progress`,
   and the report says exactly what is missing.
2. Make sure every decision taken while building is in its spec and in the task.
3. List other tasks whose plan no longer matches what was built (names, steps, decisions they rely on),
   and suggest grooming them (`/groom-task T-YYY`). Don't edit them without asking.

### 8. Report back

Tell the user: the task and branch; what was built (per HOW step, with the main files); the tests added
and the check results; every drift found and how it was decided, and where it was recorded (documents,
decision IDs); anything not done or not verified; other tasks that may need grooming; and that nothing
is committed yet.

## Self-check before finishing

- [ ] Task was ready (status To do, 0 open questions, every Depends on task Done) before any code was
      written; status set to In progress when building started.
- [ ] Every reference, every dependency task and the code it builds on were read.
- [ ] Every drift was analysed and asked; no answer was guessed; answers are in the specs and the task.
- [ ] Code follows the existing slice patterns and architecture.md §5–§6.
- [ ] Only the task's Scope "In" was built.
- [ ] `composer check`, `npm run build` and `npm run test:e2e` all passed in their last run, with nothing
      skipped or silenced; failures outside the task were asked about, not fixed silently.
- [ ] Every acceptance criterion proven and ticked; Definition of Done met; only then status set to Done.
- [ ] Status updated in the task file and the index; work is on branch `task-TXXX`, uncommitted.
