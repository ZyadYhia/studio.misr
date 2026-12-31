---
name: review-task
description: Review the local work of a task T-XXX before it is committed and pushed — the uncommitted changes and any commits not yet pushed on its task-TXXX branch — against the task file, the PRDs, the TDRs, architecture.md, schema.md, design-system.md and the task's designs in the three design canvases (screen designs, screens by task, screens by workflow) — on top of code quality, SOLID, architecture and security — and report every finding in three groups: Major (bugs that must be fixed before committing), Minor (light bugs that can be fixed in a later PR) and Nit (suggestions for code quality, architecture, design system and readability). Use when the user asks to review, check or audit their local changes or a task's work before committing, pushing or finalizing, or says "/review-task T-XXX". It runs after implement-task and before finalize-task. It ends by giving the counts (X Major, Y Minor, Z Nit) and letting the user choose what to fix — everything, Major only, Major and Minor, or nothing; it changes no code the user did not pick.
---

# Review a task before commit

You review the work of one task while it is still local — before `finalize-task` commits and pushes it
— and tell the user, in three groups, what must be fixed now, what can wait, and what could be better.
The task file and the specs are the yardstick: the code is checked against what they say, not against
your taste.

## Hard rules

1. **Review only.** Don't edit code, specs or the task, don't stage, commit or push. After the report
   the user chooses what is fixed (step 6); fix only what they pick.
2. **Every finding is verified.** Read the code around it, follow the call path, check the spec it
   cites. No finding from a hunch: if you can't show it, it isn't a finding. Something you couldn't
   settle (it depends on a decision nobody made) goes under **Questions**, not in a group. Words like
   "probably", "might", "maybe" don't appear in a finding.
3. **Every finding cites its proof:** `path:line` in the code, and the rule it breaks with its document
   and section or decision ID (`PRD 01 D1-15`, `TDR-010`, `architecture.md §5`, `DS-26`,
   `T-010 acceptance criterion 3`). A Nit that is a matter of style cites the pattern the codebase
   already uses (`path:line` of the existing slice).
4. **Classify by impact, not by size.** Use the definitions below. When a finding sits between two
   groups, pick the higher one and say why in one line.
5. **The designs are part of the yardstick.** A screen is checked against its designs in the three
   design canvases (design-system.md DS-26, DS-31), the same canvases `implement-task` builds from:
   screen designs (`42fac718-c4d4-4d26-befc-1698a707c72a`), screens by task
   (`95bb22f9-b816-44cc-b2bc-cb0fdf265b53`), screens by workflow
   (`245da990-353f-46b6-99be-600e12341367`); how to read them is in `implement-task` ("The design
   canvases"). No other artifact is a design reference. If the canvases can't be read, the design
   check is reported as not done (under **Checks**) — never as passed.
6. **Only the task's change.** Review the diff, and the code it touches as far as needed to judge it.
   Problems in code the change doesn't touch are listed once under **Outside this change**, not in the
   three groups.

## The three groups

**Major — must be fixed before committing.** The change can't ship as it is:
- a bug: wrong result, crash, unhandled error path, broken flow, data loss or corruption, race;
- it goes against the task (its WHAT, HOW, an acceptance criterion not met) or a spec (a PRD rule, a TDR
  decision, `schema.md`, `architecture.md` §5–§6 layers: CRUD in a controller, a model leaving the
  service layer, validation or authorization outside a Form Request / policy);
- security: a missing or wrong authorization check, unvalidated input, mass assignment, XSS, SQL built
  from input, a secret or `.env` value in the code;
- a check fails (`composer check`, `npm run build`, `npm run test:e2e`), or a check was skipped,
  weakened or silenced (skipped test, ignore/baseline entry, lowered Larastan level, `--no-verify`);
- a test the acceptance criteria require is missing, or a test doesn't test what it claims;
- something outside the task's Scope "In" was built (an extra screen, table, column, package, rule);
- a screen that doesn't match its designs (DS-26, DS-31): a state on the task's board in *screens by
  task* that is missing or built differently (texts, layout, order, controls, colours, error / empty /
  dialog / success state, dark, English, phone width), or a flow that doesn't lead where the *screens by
  workflow* board shows; backend work that doesn't give a designed state what it shows (data, validation
  messages, permission, real-time update).

**Minor — a light bug that can be fixed in a later PR.** Real, but small and contained, and not against
a spec or an acceptance criterion: a rare edge case with a safe outcome, a missing translation key
that falls back visibly, an imperfect message text, a missing test for a non-critical path, a small
UI glitch (spacing, RTL alignment, dark mode contrast) that doesn't block the flow. A design difference
is Minor only when it is that small (a few pixels of spacing, a slightly different shade) and the
screen still reads and works as designed; anything a user would notice as different is Major.

**Nit — a suggestion.** Nothing is wrong, it could be better: clearer naming, duplicated code that an
existing helper already does, a simpler structure, a better fit with the existing architecture
patterns, using a design-system token or component instead of a one-off style, readability, comments,
and the general code-quality points: SOLID (one reason to change per class, depending on contracts not
concrete classes, no fat interfaces), small focused methods, no dead code, clear boundaries between
layers.

## Agents

This skill asks for these agents to be used:

| Step | Agent | What it does for you |
|---|---|---|
| 2 | `design-reader`, when a screen changed | The design list |
| 3 | `check-runner`, then `design-checker` | The three checks, then the design check |
| 4 | `spec-reviewer` and `code-reviewer`, together | Two separate reviews by agents that didn't write the code. Start them at step 2, they only read |
| 4, status | `status-checker` | The task's status in every place |
| 6, after the user picked | `bug-fixer` | One finding each, one after the other when they may touch the same files |

- Do your own review of the change too. Then merge the lists: one problem is one finding, and rule 2 applies
  to theirs as well. Open each `path:line`, and drop what you can't confirm.
- You decide the final group (Major, Minor, Nit) of every finding.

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

### 1. Find the change

1. `git branch --show-current` and `git status`. Find the task from the branch name (`task-T005` →
   T-005) or the user's message; if neither names one, ask which task this is.
2. Collect everything not yet pushed:
   - commits on the branch not on the remote: `git log --oneline origin/main..HEAD` (and
     `@{upstream}..HEAD` if the branch is pushed);
   - the full change against `main`: `git diff main...HEAD` plus the uncommitted work: `git diff HEAD`
     (staged and unstaged) and untracked files (`git status --porcelain`, read them in full).
3. If there is no change at all, say so and stop.

### 2. Load the yardstick

1. The task file in full: WHAT, WHY, HOW (scope In/Out, data changes, steps), decisions (including
   "Decided while building"), acceptance criteria, its **Design** row.
2. Every document in its References at the cited sections, plus `docs/engineering/architecture.md`
   always, `schema.md` when data is read or written, `design-system.md` when there is UI, and the
   Definition of Done in `docs/engineering/tasks/README.md`.
3. **The designs**, whenever the change touches a screen (with or without a Design row): the screen
   artboards, the task's board in *screens by task* and its stage in *screens by workflow*. Make the
   list of every state on the task board (role, language, theme, width, starting data), every text and
   control, and the screens before and after it. A change that touches a screen while the task has no
   Design row is a **Question** (does it need a design first?).
4. One existing slice the change resembles, end to end, to know the patterns the code should follow.

### 3. Run the checks

Run the project's checks as `implement-task` step 6 lists them: `composer check`, `npm run build`,
`npm run test:e2e`. Then the **design check**: open each state from the design list on the local site
(same role, language, theme, width), take a screenshot, and compare it with its design frame; note each
state as matching or differing. A failure is a Major finding with its output. A check that can't run (Herd site not
reachable, missing tool) is reported under **Checks**, not counted as a pass. If `npm run build`
changes a generated file, report it (the change isn't complete without it) — don't keep or revert it.

### 4. Review

Go through the change file by file, then as a whole:
- **Task and specs:** each HOW step done as written; each acceptance criterion met and proven by a test;
  nothing outside Scope "In"; every rule in the cited PRDs and TDRs respected; new decisions recorded
  in their spec (Definition of Done item 6); the task's status the same in its file, the index and every
  workflow file that lists it (`docs/engineering/workflow-tests/`), and its row in the Google Sheet
  ("Google Sheet" in `docs/engineering/tasks/README.md`). When a fix the user picked changes the status, change it in all of
  them in the same step.
- **Correctness:** logic, error paths, null and empty cases, boundaries, transactions
  (`RunsInTransactions`), concurrency, migrations (reversible, matching `schema.md`).
- **Security and access:** Form Requests, policies and roles (PRD 03, TDR-009, TDR-010), activity log
  where the specs require it (TDR-011).
- **Architecture:** layers and contracts as `architecture.md` §5–§6 and the existing slices (DTOs,
  service and repository contracts, `ServiceLayerServiceProvider` bindings).
- **Frontend and design:** every state on the task board built and matching its frame (from the design
  check); texts as in the design and in both translation files; the flow leads where the workflow board
  shows; design-system tokens and components, no one-off styles; Arabic and English, RTL and LTR, light
  and dark, phone width (TDR-013, design-system.md); accessibility.
- **Backend for the design:** every designed state gets what it shows — the data, the validation and
  error messages, the permission that shows or hides a control, the real-time update.
- **Code quality:** SOLID, readability, duplication, naming, size of classes and methods, following the
  existing slices.
- **Tests:** the right layer (Pest, Vitest + RTL, Playwright, TDR-014), meaningful assertions, no
  skipped or `only` tests.
- **Hygiene:** no debug leftovers (`dd`, `dump`, `console.log`), no secrets, generated files up to date,
  no fixed versions added (TDR-001), no unused code or translation keys.

Before writing the report, re-check each finding against rule 2 and its group against the definitions.

### 5. Report

Write the report in the user's language, in this shape:

```
Review — T-XXX <title> (branch task-TXXX)
Change: N files, +A / −D lines · K unpushed commits · uncommitted: yes/no

Checks: composer check ✅/❌ · npm run build ✅/❌ · npm run test:e2e ✅/❌/not run (why)
Design: N of M states match (task board T-XXX) / not checked (why) / no screen in this change

Verdict: Ready to commit / Not ready — X Major

Found: X Major · Y Minor · Z Nit

Major (must fix before commit)
M1. <one-line title> — path:line
    What: … Why it matters: … Breaks: <doc + section/ID>
    Fix: …
Minor (can be fixed in a later PR)
m1. …
Nit (suggestions)
n1. …

Questions (not settled by the specs): …
Outside this change: …
```

- Number findings so the user can pick them (`M1`, `m2`, `n3`). A group with nothing says "None".
- **Verdict** is "Ready to commit" only with 0 Major findings, every check passed and, for a change
  with a screen, the design check done with every state matching.
- The **Found** line always gives the three counts, even when one is 0.

### 6. Let the user decide what gets fixed

The user decides what is fixed, never you. Right after the report, when there is at least one finding,
ask with `AskUserQuestion` — the question standing on its own, with the counts in it, e.g. "The review
of T-XXX found 2 Major, 3 Minor and 4 Nit. What should I fix?" — and these options, leaving out any
option whose groups are all empty:

| Option | Fixes |
|---|---|
| Fix everything | every Major, Minor and Nit |
| Fix Major only | the Majors; Minors and Nits stay as they are |
| Fix Major and Minor | the Majors and Minors; Nits stay |
| Fix nothing now | nothing; the report stands |

The user can also answer with "Other" and pick findings by number (`M1, m2, n3`). Then:

1. Fix exactly what was picked, nothing more. Each fix follows `implement-task` (no assumptions, specs
   before code, the existing patterns). A fix that needs a decision the specs don't make is asked, not
   guessed.
2. For each fix, say in one line what was changed and where (`M1 — fixed in path:line: …`).
3. Review again from step 1 and give the new report with the new counts. The work is ready for
   `/finalize-task` only when that report says "Ready to commit".
4. For findings left unfixed: if Majors remain, say plainly that the work is not ready to commit. For
   Minors left for later, offer once to plan a follow-up task with `/plan-task`; don't plan it without a
   yes.

When there are 0 findings, skip the question: say the work is ready to commit and suggest
`/finalize-task T-XXX`.

## Self-check before finishing

- [ ] The whole unpushed change was reviewed: commits not on the remote, staged, unstaged and untracked.
- [ ] The task, its References, architecture.md (and schema.md / design-system.md / the Design artboard
      where relevant) were read before judging.
- [ ] All three checks run, or reported as not run with the reason.
- [ ] For a change with a screen: the designs read in all three canvases (no other artifact), every
      state on the task board compared with the built screen, and the result in the **Design** line.
- [ ] Every finding verified, with `path:line` and the rule it breaks; nothing guessed; open points are
      under Questions.
- [ ] Each finding in the right group (Major / Minor / Nit) by the definitions above.
- [ ] The report gives the counts (X Major · Y Minor · Z Nit) and lists each group's findings.
- [ ] The user chose what to fix (everything, Major only, Major and Minor, nothing, or by number); only
      that was fixed, then the work was reviewed again.
- [ ] No code, spec or task changed, nothing committed or pushed, except what the user picked.
