---
name: groom-task
description: Groom an existing planned task (T-XXX in docs/engineering/tasks/) from a product and a technical perspective before it is built, or when it may have gone stale. Use when the user asks to groom, refine, re-check, review, refresh or validate a task, asks whether a task is still valid or ready to start, or says "/groom-task T-XXX". It runs after plan-task. It checks the task against the current specs (PRDs, TDRs, architecture.md, schema.md, design-system.md) and its designs in the three design canvases (screen designs, screens by task, screens by workflow), against the tasks it depends on, and against the code that exists now, and shows what the task would change in the current codebase. When anything is stale, conflicting or unclear, it asks the user instead of assuming, then records the answers in the specs and the task.
---

# Groom a task

`plan-task` writes a task at one point in time. After that, specs change, the tasks it depends on get
built, and the code moves on. Grooming checks that a planned task still holds **now**, from two angles:

- **Product:** is the problem still the right one, does it still match the PRDs, are the acceptance
  criteria complete and testable?
- **Technical:** do the HOW steps still fit `architecture.md`, `schema.md`, the TDRs and **the code
  that exists today**? What will the task touch or break in the current codebase?

The result is either **"ready to build"** or a list of findings that the user has answered, with the
answers recorded in the specs and the task.

Grooming is not planning and not building. Do not write application code. Do not plan new tasks here
(use `plan-task` for that, step 7).

## Hard rules

1. **Input is an existing task.** The user names one task (`T-XXX`), or several. If none is named, ask
   which one. If the task file does not exist, stop and point to `plan-task`.
2. **No assumptions. Ask.** Each finding is either proven by a source (a spec section, a task, or a
   code location `path:line`) or it is a question for the user. Never settle a stale or conflicting
   point yourself, even when one answer looks obvious. Words like "probably", "assume", "likely" and
   "presumably" must not appear in the task, the specs or the grooming log.
3. **Evidence for every finding.** Quote or cite what the task says, and quote or cite what the spec
   or code says now. A finding without both sides is not a finding.
4. **Nothing is rewritten silently.** The task file and the specs change only after the user has
   answered (step 6). Answers go into the specs first, then into the task, following `plan-task`
   rule 8 (specs move with the task) and its step 6 format (decision IDs, `~~old~~ **Changed
   (YYYY-MM-DD):** new (T-XXX)`, Last updated).
5. **Same task, same problem.** If grooming shows that the task's problem itself has changed (it is
   solved elsewhere, split differently, or no longer wanted), do not rewrite it into a different task.
   Ask the user, and if they agree, mark it and hand over to `plan-task` (step 7).
6. **A task in progress or done is not re-scoped without asking.** For those, report the findings and
   ask before you edit anything.

## Agents

This skill asks for these agents to be used, started together once step 1 gave the baseline:

| Step | Agent | What it does for you |
|---|---|---|
| 2 – 3 | `spec-drift-finder` | What is stale, in conflict or missing in the specs, dependencies and other tasks. Give it the baseline commit |
| 3.6 | `design-reader`, when the task has a screen | The design states, to compare with the scope and acceptance criteria |
| 4 | `code-mapper` | The map of the HOW steps to the code, and the Impact list |
| 6.5 – 6.7 | `status-checker` | Reads the statuses back after you updated them |

- The product judgement (is it still the right problem, which flows are open) and every question to the user
  stay with you.

How to use them (their files are in `.claude/agents/`):
- An agent doesn't see this conversation. Give it the ID, the paths, the user's answers so far and exactly
  what to return.
- Start agents that don't need each other's result in the same message, so they run together, and carry on
  with work that doesn't wait for them.
- Their report is a lead, not proof: open the lines or screenshots behind anything you act on or report.
  The hard rules stay yours, and only you ask the user, with `AskUserQuestion`.
- A small job (one state, one file) is quicker without an agent. If an agent isn't available or fails, do
  its step yourself, and never skip the step.

## Workflow

### 1. Load the task and its context

1. Read the task file in full: header table (Status, Depends on, Related, References), WHAT, WHY, HOW
   (scope, data changes, steps), decisions, open questions, acceptance criteria, any earlier grooming
   log.
2. Read `docs/engineering/tasks/README.md`: the task's row, and the status of every task in
   "Depends on" and "Related".
3. Find when the task was last planned or groomed:
   `git log -1 --format='%h %ad' --date=short -- docs/engineering/tasks/<task file>`, and the
   "Last groomed" row if the task has one. This is the **baseline date**.

### 2. Find what has changed since the baseline (staleness check)

Work through each source and collect every difference as a **finding**. A finding has the form
"the task says X (cite), the source now says Y (cite)".

1. **Specs changed.** For every document in References, plus `architecture.md` and `schema.md`:
   - `git log --since=<baseline> --oneline -- <doc>` and `git diff <baseline commit> -- <doc>` to see
     what changed.
   - Look for every decision ID the task cites (e.g. `D2-14`). Is it now struck through, marked
     **Changed** or **Removed**, or contradicted by a newer decision?
   - Look for new decisions or open questions in those documents that cover the task's area but are
     not in the task.
2. **Dependencies moved.** For each "Depends on" task: is it done? Did its scope, steps or decisions
   change in a way this task relies on (e.g. a service it was going to provide has a different name or
   shape, or was moved to another task)?
3. **Other tasks overlap.** Search `docs/engineering/tasks/` for tasks planned since the baseline that
   cover part of this task's scope, or that changed a rule this task uses.
4. **Open questions.** Are the task's open questions now answered in a spec? Are they still open?

If nothing changed, say so and continue: a task that is not stale still gets the product and technical
review below.

### 3. Product review

Read the PRDs (`docs/prd/`) and `docs/README.md` for the task's area, then check:

1. **WHAT** still describes a real problem that the PRDs confirm, with one problem only.
2. **WHY** still holds: the trigger and the dependency reasons are still true.
3. **Scope In / Out** matches the PRD rules. Note any PRD rule in this area that no task covers, and
   any scope item that has no PRD rule behind it (that breaks the Definition of Done: "nothing built
   that isn't in the specs").
4. **User flows and edge cases.** For each role that uses the feature (PRD 03 permission table):
   what they see, what they can do, what happens on errors, empty states, concurrent edits, day
   boundaries (Cairo time), Arabic / English and RTL / LTR. Each one the specs leave open is a question.
5. **Acceptance criteria** cover every rule in scope, each is testable, and each names how it is
   tested.
6. **Design.** If the task touches a screen or anything a user sees, its **Design** row links all
   three design canvases (design-system.md DS-31: screen designs, screens by task, screens by
   workflow — no other artifact counts). Read the linked boards and check that every state on the
   task's board is in the scope and the acceptance criteria, and that the task and the PRDs say the
   same as the design. A missing link to one canvas is added (ask if you can't find the board). A
   missing design, or one that doesn't cover the task, follows `plan-task` step 5b: propose making it,
   and the task is `To do — design awaiting approval` until the user approves it. A design that
   disagrees with the task or a PRD is a question, never settled by you (DS-26).

### 4. Technical review against the current codebase

This is the part `plan-task` cannot do, because the code did not exist yet. Read the code; do not rely
on memory or on the task's description of it.

1. **Map each HOW step to the code.** For every class, contract, repository, DTO, enum, Form Request,
   policy, route, migration, broadcast event, page or component the step names or needs, look it up
   (`app/`, `routes/`, `database/`, `resources/js/`, `tests/`). Record one of:
   - **Exists and fits** — cite `path:line`.
   - **Exists but differs** — name, signature, behaviour or location differs from what the task
     expects. Cite both.
   - **Missing, and a dependency was meant to add it** — check that task's status.
   - **Missing, and no task adds it** — a gap.
2. **Impact on the current code.** For everything the task will change (a service method, a model, an
   enum such as `App\Enums\Permission`, a migration, a shared component, a channel), find who uses it
   now: search for callers, bindings in `ServiceLayerServiceProvider`, routes, tests, and frontend
   imports. List what the change touches beyond the task's own files, and what could break (existing
   tests, existing broadcasts, existing permissions, generated TypeScript types).
3. **Schema.** Compare the task's "Data changes" and the tables it reads or writes with
   `docs/engineering/schema.md` **and** the migrations in `database/migrations/`. Any column, index or
   relation that differs between the three is a finding.
4. **Architecture rules** (`architecture.md` §3, §5, §6): layers (Form Request → controller → service
   contract → repository), validation and authorization in Form Requests, models not leaving the
   service layer, transactions, activity log, optimistic locking (`version`), broadcasts after commit.
   Check that the steps use the patterns the codebase actually has now (for example the existing
   `ActivityLogService`), not new ones.
5. **TDRs.** Packages and mechanisms in the steps are the ones the TDRs decided and the ones installed
   (`composer.json`, `package.json`).
6. **Tests.** The test step names cases for every acceptance criterion, in the tools of TDR-014, and
   fits the existing test layout in `tests/`.

### 5. Present the findings

Show the user a short report, grouped and ordered by how much they block the task:

| Kind | Meaning |
|---|---|
| **Conflict** | The task contradicts a spec, another task or the current code. Must be resolved. |
| **Stale** | The task relies on something that has changed since it was planned. |
| **Gap** | Something the task needs that no spec or task defines. |
| **Impact** | Existing code outside the task that the task will change or may break. |
| **OK** | Checked and still valid (list briefly, so the user sees what was covered). |

Each finding: one line saying what it is, the task's side and the current side with their sources, and
(for anything except OK and Impact) the question it raises.

### 6. Ask the user, then record the answers

1. For every Conflict, Stale and Gap finding, work out the options and which one you recommend and
   why, based on the specs and the code. Ask with `AskUserQuestion`: up to 4 questions per call,
   recommended option first and marked "(Recommended)", each question standing on its own (name the
   task, the decision ID and the code location in it). Keep asking until each finding is answered or
   the user chooses to leave it open.
2. Ask about an Impact finding only when the change needs a decision (for example, changing a shared
   service's signature that other code uses).
3. **Record the answers, specs first** (`plan-task` step 6): each business rule goes into its PRD,
   each technical decision into its TDR, and module, structure, schema and design rules into
   `architecture.md`, `schema.md` or `design-system.md`. Write them with the next decision ID, the date
   and the task ID, keep the old text struck through, and bump Last updated. Then search the other
   tasks and specs for the IDs and wording you changed, and list any other task that is now out of
   date (ask before editing it).
4. **Then update the task file:**
   - Fix the parts the answers changed (References, Scope, Data changes, Steps, Acceptance criteria).
   - Move answered questions from "Open questions" to "Decisions taken while planning" as
     "… decided with the user on YYYY-MM-DD while grooming; recorded in …".
   - Keep unanswered ones in "Open questions" with options and recommendation.
   - Add or update a `| Last groomed | YYYY-MM-DD |` row in the header table.
   - Add or update a `## Grooming log` section at the end of the file (template below).
5. **Update the index row** in `docs/engineering/tasks/README.md`: the one-line description if the
   problem's wording changed, "Depends on", and Status (`To do`, `To do — N open questions`, or
   `Blocked — reason`). Do not change `In progress` or `Done` without asking.
6. **Update the workflow files** in `docs/engineering/workflow-tests/`: the same status in every file that lists the
   task (`grep -l "T-XXX-" docs/engineering/workflow-tests/WF-*.md`), and the steps, acceptance criteria
   and test cases the answers changed. If the task now belongs to another workflow, or no longer to one,
   update that file's task table and the README index there.
7. **Update the Google Sheet** ("Google Sheet" in `docs/engineering/tasks/README.md`), in the same step: the task's status, dependencies,
   «محتاجة groom؟» (`لأ` once it is groomed with nothing left open), «آخر groom» and notes. Another task
   that this grooming made out of date gets `خفيف` or `كامل` with the reason in its notes.

### 7. When the task itself no longer holds

If the user agrees that the task is a duplicate, solved elsewhere, or no longer wanted: set its status to
`Blocked — reason` (e.g. `Blocked — superseded by T-YYY`, one of the statuses in the tasks README; the
number is never reused) in the task file, the index, the workflow files and the Google Sheet, and explain this in the
grooming log. Ask whether the workflows that list it should drop it or depend on the task that replaces it. If it must be split or replaced, tell the user to run `/plan-task` for the new work and
link the tasks through "Related" once it exists.

### 8. Report back

Tell the user: the task groomed and its baseline date; what had gone stale; the product and technical
findings; what the task will change in the current codebase (the Impact list); which questions were
answered and where the answers were recorded (documents and decision IDs); which other tasks may now
need grooming; which questions are still open; and whether the task is **ready to build** (status To do,
no open questions, every "Depends on" task Done). If it is, the next step is `/implement-task T-XXX`.

## Grooming log template

Append to the end of the task file (newest entry first if there are several):

```markdown
## Grooming log

### YYYY-MM-DD

- Baseline: planned / last groomed on YYYY-MM-DD (commit `abc1234`).
- Stale since baseline: … (or "nothing")
- Code checked: `app/Services/…`, `database/migrations/…`, … (what exists, what is missing)
- Impact on current code: … (callers, tests, types, channels that the task will touch)
- Decided with the user: … → recorded in PRD 02 D2-xx, schema.md `table.column`, …
- Still open: … (or "none")
- Result: Ready to build / Not ready — N open questions / Blocked — reason
```

## Self-check before finishing

- [ ] Task, index row, every dependency and every reference read; baseline date found.
- [ ] Every cited decision ID checked against its current text in the spec.
- [ ] Every HOW step mapped to real code with `path:line`, or marked missing with the task that adds it.
- [ ] Callers and tests of everything the task changes listed under Impact.
- [ ] `schema.md`, the migrations and the task agree, or the difference was asked about.
- [ ] Every Conflict, Stale and Gap finding was asked, not decided; no guess written anywhere.
- [ ] Answers recorded in the specs before the task; Last updated bumped; other affected tasks listed.
- [ ] Task file has "Last groomed" and a grooming log entry; index row status is correct, and the
      same in every workflow file that lists the task and in the Google Sheet (read back), or the user
      told which cells are left.
