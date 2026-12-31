---
name: plan-task
description: Plan a new build task (feature, business case, or bug) for this project and write it to docs/engineering/tasks/ as T-XXX with WHAT / WHY / HOW, open questions, and an index entry. Use whenever the user asks to plan, create, write, split, or add a task, ticket, or work item, or says "/plan-task". Always checks the task index for earlier tasks that solved the same problem, consults architecture.md first, and schema.md whenever the work touches the database, and updates every affected spec (PRDs, TDRs, architecture.md, schema.md, design-system.md, docs/README.md) so the documents never go stale — for new tasks and for tasks that change an existing feature.
---

# Plan a task

You turn the user's input (a requirement, business case, or bug) into one or more task files under
`docs/engineering/tasks/`, keep `docs/engineering/tasks/README.md` (the single index) up to date, and
bring every spec the task touches up to date in the same run.

The task is a plan, not code. Do not write application code while running this skill.

## Hard rules

1. **Tasks live only in `docs/engineering/tasks/`.** File name: `T-XXX-short-kebab-title.md`.
2. **IDs are sequential.** `T-XXX` with three digits, next number after the highest one in the index
   (never reuse or skip a number, even if a task was dropped).
3. **One problem per task.** If the input holds more than one problem, split it into several tasks and
   link them through "Depends on".
4. **No assumptions.** Every statement in a task must come from the user's input or from a spec
   (PRD, TDR, engineering doc), and is cited. Anything else is an **open question**, never a guess
   written as fact. Words like "probably", "assume", "likely", "we can guess" must not appear in a task.
5. **Every task has WHAT, WHY, HOW** (see the template below), in that order.
6. **The index is the single source** for "what tasks exist": every task you create gets a row with a
   one-line description in `docs/engineering/tasks/README.md`.
7. **Already solved → stop and ask.** If an existing task already solves the same problem, do not plan
   a new one until the user has said what is different this time (step 2).
8. **Specs move with the task.** The project is spec-driven: a task follows the specs and never gets
   ahead of them. Every rule or decision a task adds, changes or removes is written into the spec it
   belongs to (step 6) **before** the task file is written, whether the task is new work or a change to
   an existing feature. When the run ends, no PRD, TDR or engineering doc may contradict a task, and no
   task may rely on a rule that exists only in the task file.

## Agents

This skill asks for these agents to be used:

| Step | Agent | What it does for you |
|---|---|---|
| 3, when an existing feature changes | `code-mapper` | What exists now and what the change would touch. Describe the change to it, there is no task file yet |
| 3 and 5b, when a screen is involved | `design-reader` | What the canvases already show, and what they don't |
| 6, consistency | `spec-drift-finder` | After the task file is written: checks it against the specs you updated and the other tasks |
| 8 – 8c | `status-checker` | Reads the index, workflow files and Google Sheet back |

- Step 2 (is it already solved?), the split into tasks, the design and the wording of the specs stay with you.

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

### 1. Understand the input

Restate to yourself, in one sentence, the problem being solved: who is affected, what is wrong or
missing. If you can't write that sentence from what the user gave you, ask before reading further.

### 2. Check earlier tasks (always, before planning)

1. Read `docs/engineering/tasks/README.md` — the index and one-line descriptions.
2. Open every task whose title or description is close to the input, and read it in full
   (WHAT, scope, steps, acceptance criteria, status).
3. Decide:
   - **Same problem already covered** (fully or partly): stop. Tell the user which task(s) cover it,
     quoting the relevant parts, and their status. Then ask with `AskUserQuestion` what is being solved
     differently now — e.g. a new case, a bug in the done work, a changed business rule, or it was a
     duplicate after all. Plan only after they answer; the new task's WHY must say how it differs from
     the earlier task and reference it.
   - **Related but different**: continue, and list the related tasks in "Depends on" or "Related".
   - **New**: continue.

### 3. Consult the specs

Read in this order, and note the exact sections you rely on (they become the task's References):

1. **`docs/engineering/architecture.md` — always, first.** Layers, modules, cross-cutting rules
   (permissions, activity log, optimistic locking, real-time, transactions), code structure. The HOW must
   follow it.
2. **`docs/engineering/schema.md` (and TDR-006) — whenever the work reads or changes data**: new or
   changed tables, columns, indexes, relations, migrations, or a new query on existing data. Name the
   exact tables and columns. A table or column that isn't in `schema.md` is an open question
   ("add column X to Y?"), not a step.
3. **PRDs (`docs/prd/`)** — the business rules (decision IDs like D2-15) behind the WHAT and WHY.
4. **TDRs (`docs/tdr/`, index in `docs/tdr/README.md`)** — technical decisions for anything the HOW
   uses (auth, permissions, real-time, testing, localization, …).
5. **`docs/engineering/design-system.md`** — when the task has UI.
6. **The three design canvases** (design-system.md DS-26, DS-31) — when the task touches a screen or
   anything a user sees: *screen designs* (https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV, slug
   `42fac718-c4d4-4d26-befc-1698a707c72a`), *screens by task*
   (https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc, slug `95bb22f9-b816-44cc-b2bc-cb0fdf265b53`),
   *screens by workflow* (https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv, slug
   `245da990-353f-46b6-99be-600e12341367`). Read each one's `project/canvas.json` (`claude-artifacts`
   `read_file`) for its boards, then the boards that match. No other artifact is a design reference.
   Step 5b decides what to do with what you find.

If the specs contradict the input, or each other, that is an open question — do not pick a side silently.

### 4. Split into single problems

List the distinct problems in the input. Each one that can be built, tested and shipped on its own is
its own task. Order them, and set "Depends on" between them. If a split is unclear, ask the user.

### 5. Resolve open questions with the user

Collect everything the input and specs do not answer. For each one, work out the options and which you
recommend and why (based on the specs and the codebase). Then ask the user with `AskUserQuestion`
(recommended option first, marked "(Recommended)"), up to 4 questions per call.

- Answered → write the answer into the task as a decision with its source ("decided with the user on
  YYYY-MM-DD"), and record it in the spec it belongs to in step 6.
- Not answered, or the user wants to decide later → keep it in **Open questions** with the options and
  your recommendation. A task with open questions is not ready to start; say so in its status.

### 5b. Link the design, or have one made and approved

Decide whether the task needs a design. It does when it adds or changes a screen, a state, a visible
text, a control, or a step of what the user does — and also when a backend change shows up for the
user (a new error or warning, a permission that hides or shows something, a real-time update, a new
step or order in the workflow), because the design is what explains those steps and the flow. A task
with no visible effect (tooling, infrastructure, a background job nobody sees) needs none: its Design
row says `— (no screen)`.

When it needs one:

1. **A design exists** (step 3 item 6) and covers what the task builds: link it in the task's
   **Design** row — the screen artboard in *screen designs*, the task's board in *screens by task*
   (`#artboard-TXXX`) and its stage in *screens by workflow* (`#artboard-Area-…`), in the format the
   existing tasks use (e.g. T-013). If the design exists but differs from the input or a PRD, that is
   an open question (DS-26), not something to pick.
2. **No design, or it doesn't cover the task** (a missing screen, state or step): don't plan the screen
   from words. Tell the user what is missing and propose making the design, with `AskUserQuestion`
   ("Make the design for T-XXX now (Recommended)" / "Plan without a design for now — the task stays
   blocked on it" / "This task has no visible change"). On a yes, make it before writing the task:
   - read the Design type's instructions first (`read_file` with path `SKILL.md` on the canvas) and
     follow them to change the canvases; the canvases may be shared, so pass the `shared_live` and
     `artifact_title` their `get_artifact` / `list_files` answer asks for;
   - in *screen designs*: add or change the screen artboard and the clickable prototype;
   - in *screens by task*: add a board `TXXX.dc.html` with every state the task builds (empty, filled,
     errors, dialogs, warnings, success) and the same screen in dark, English (LTR) and phone width,
     like the existing boards;
   - in *screens by workflow*: add the task to the board of its stage, so it shows where the user
     comes from and goes next;
   - build only from design-system.md tokens, shadcn/ui patterns and lucide-react icons, and from the
     PRD rules; a rule nobody decided is an open question, not a design choice.
3. **The user must approve it.** Send the user the links to the new or changed boards and ask them to
   look at them. Until they say in this conversation that the design is approved, the task's status is
   `To do — design awaiting approval` (in the file and the index), so `implement-task` won't start it.
   Change requests are made in the canvases and shown again. When they approve, write in the Design row
   `Approved by the user on YYYY-MM-DD.` and set the status to `To do` (or `To do — N open questions`),
   also in the workflow files (step 8b) and the Google Sheet (step 8c).
   Never treat silence, or your own judgement, as approval.

### 6. Update the specs (always, before writing the task)

List every rule the task adds, changes or removes — from the user's input and from the answers in step 5
— and write each one into the document it belongs to:

| What changes | Where it goes |
|---|---|
| Business rule (who can do what, what a screen shows, limits, wording) | The matching PRD in `docs/prd/` (`00-overview.md` for product-wide decisions; 01 customer entry; 02 staff workflow; 03 roles, permissions and the permission table) |
| Technical decision (package, tool, mechanism, infrastructure) | The matching TDR in `docs/tdr/`. A topic no TDR covers gets a new `TDR-XXX` (next number, the template in `docs/tdr/README.md`) and a row in the TDR index |
| Module, who uses it, cross-cutting rule, code structure, background work, environment | `docs/engineering/architecture.md` (§4 modules table, §5 cross-cutting rules, §6 code structure, §7, §8) |
| Table, column, index, relation | `docs/engineering/schema.md`: the table section, the "Tables at a glance" row, the ERD (Mermaid) and the relationship table. The ERD images `erd.png` / `erd.svg` must be regenerated to match; if you can't regenerate them, say so in the report |
| Colour, token, font, size, component rule | `docs/engineering/design-system.md` |
| Product summary, flow, stack, look and feel | `docs/README.md` (its summary sections, and its "Changes" table when a decision taken with the studio owner changes) |

How to write the change, following the conventions already in those files:

- **New rule:** add it with the document's next decision ID (e.g. the next `D2-xx` in PRD 02), and cite
  the source: the user's input or "decided with the user on YYYY-MM-DD", plus the task ID.
- **Changed rule:** keep the old text struck through and add the new one after it:
  `~~old text~~ **Changed (YYYY-MM-DD):** new text (T-XXX).`
- **Removed rule:** `~~old text~~ **Removed (YYYY-MM-DD):** reason (T-XXX).`
- **Still open:** a question the user hasn't answered also goes into that document's "Open questions"
  section, so the spec shows the gap too.
- Update the document's **Last updated** date (and its Status line if it says all questions are settled
  while an open question was just added).
- Write only what was decided. Never put a guess into a spec, exactly as in a task (rule 4).

Then keep the rest consistent:

1. Search the specs and every task in `docs/engineering/tasks/` for the decision IDs and wording you
   changed. Fix references and quoted rules that are now out of date in other documents.
2. If another task's **scope or steps** no longer match the updated specs, don't rewrite that task
   silently: list it in the report and ask the user whether to update it (or plan a change task).
3. `docs/owner-presentation/` is a generated deck of the business decisions. Don't edit it here; if a
   business decision changed, say in the report that the deck is out of date.

### 7. Write the task file(s)

Use the template below. Keep the language plain and concrete. Cite references inline (e.g. "(PRD 02 D2-18)").

### 8. Update the index

In `docs/engineering/tasks/README.md`, add one row per new task to the Index table, in ID order:
`| [T-XXX](T-XXX-file.md) | one-line description | depends on | status |`.
The one-line description says what the task solves, so an agent can scan the index and know whether a
task is relevant without opening it. Status is `To do`, `To do — N open questions`, or `Blocked — reason`.

### 8b. Update the workflow files

The workflows in `docs/engineering/workflow-tests/` (rules in its `README.md`) list the tasks they depend on, with
each task's status.

1. For each new task, find the workflows it belongs to: it adds or changes a step, a rule, a screen or a
   state they test. Add a row to "Tasks it depends on" in each of those files (task link, what the
   workflow needs from it, the same status as in the index) and add the task to its row in the README
   index.
2. If the task changes what a workflow does or shows, update its steps, acceptance criteria and test
   cases to the new rule, with its source.
3. A new flow that no file covers: ask the user whether to add a workflow file for it. A task that
   belongs to no workflow (tooling, for example) is said so in the report.

### 8c. Update the Google Sheet

In the same step as the index, add each new task as a row in the task tracker sheet, and change the row of
every task whose status, dependencies or scope this planning changed, as "Google Sheet" in `docs/engineering/tasks/README.md` says.
A new task gets `لأ` under «محتاجة groom؟». If a workflow file's tasks changed in step 8b, change its row in
**By workflow** too.

### 9. Report back

Tell the user: which task file(s) were created, the problem each solves, related earlier tasks, which
decisions were taken, **which spec documents were updated and how** (decision IDs added / changed /
removed), other tasks that may need changing, and which open questions remain.

## Task template

```markdown
# T-XXX — Title

| | |
|---|---|
| Status | To do / To do — N open questions / To do — design awaiting approval / Blocked — reason |
| Type | Feature / Business case / Bug |
| Depends on | T-YYY, … (or —) |
| Related | Earlier tasks touching the same area (or —) |
| References | architecture.md §…; schema.md `table.column`; PRD … D…; TDR-…; design-system.md … |
| Design | [Screen](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-…) — screen designs canvas. **Every state:** [T-XXX · …](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-TXXX) — screens by task. **In the workflow:** [stage](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-…) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). Approved by the user on YYYY-MM-DD. (Or `— (no screen)`.) |

## WHAT — the problem

What we are solving: the business case, the missing capability, or the bug (for a bug: what happens,
what should happen, how to reproduce). One problem only. Facts only, each cited.

## WHY — why it matters, and why now

Why this is a problem (who is affected and how), and why the task is introduced now (what triggered it:
a decision, a dependency, a bug report, the owner meeting, …). If an earlier task covered this area,
say what is different this time and link it.

## HOW — how we will solve it

### Scope
In: …
Out (other tasks): … (T-ZZZ)

### Data changes
"None", or the exact tables / columns / indexes / migrations from schema.md.

### Steps
1. Technical steps in build order, following architecture.md (layers: Form Request → controller →
   service contract → repository; permissions; activity log; transactions; broadcasts after commit; …).
2. …
n. Tests: Pest / Vitest / Playwright, naming the cases (TDR-014).

## Decisions taken while planning

- … — decided with the user on YYYY-MM-DD; recorded in … (e.g. PRD 02 D2-41) (or "none")

## Open questions (answer before starting)

1. **Question?** Context. Options: A / B. Recommendation: A, because …
(or "None")

## Acceptance criteria

- [ ] … — tested.
- [ ] Definition of Done (tasks/README.md) met.
```

## Self-check before finishing

- [ ] Index read and similar tasks opened; duplicates raised with the user before planning.
- [ ] architecture.md consulted; schema.md consulted if any data is read or changed.
- [ ] Every added / changed / removed rule is written into its PRD, TDR or engineering doc, with the
      task ID and date; Last updated bumped; ERD images flagged or regenerated if schema.md changed.
- [ ] No spec contradicts the task, and no other task quotes an out-of-date rule.
- [ ] Design decided (step 5b): linked in all three canvases, or made and approved by the user (status
      says `design awaiting approval` until then), or `— (no screen)` for a task nobody sees.
- [ ] Each task solves exactly one problem.
- [ ] WHAT, WHY, HOW all present and in order.
- [ ] No statement without a source; every gap is an open question.
- [ ] ID is the next in sequence; file name matches; index row added with a one-line description.
- [ ] Every workflow the task belongs to lists it with its status (step 8b), or the report says it
      belongs to none.
- [ ] The Google Sheet has the same tasks, dependencies and statuses as the index (step 8c, read back), or
      the user was told which cells are left.
