---
name: review-task
description: Review the local work of a task T-XXX before it is committed and pushed — the uncommitted changes and any commits not yet pushed on its task-TXXX branch — against the task file, the PRDs, the TDRs, architecture.md, schema.md, design-system.md and the screen designs, and report every finding in three groups: Major (bugs that must be fixed before committing), Minor (light bugs that can be fixed in a later PR) and Nit (suggestions for code quality, architecture, design system and readability). Use when the user asks to review, check or audit their local changes or a task's work before committing, pushing or finalizing, or says "/review-task T-XXX". It runs after implement-task and before finalize-task. It ends by giving the counts (X Major, Y Minor, Z Nit) and letting the user choose what to fix — everything, Major only, Major and Minor, or nothing; it changes no code the user did not pick.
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
5. **Only the task's change.** Review the diff, and the code it touches as far as needed to judge it.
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
- a screen that doesn't match its **Design** artboard in the screen designs canvas (design-system.md
  DS-26).

**Minor — a light bug that can be fixed in a later PR.** Real, but small and contained, and not against
a spec or an acceptance criterion: a rare edge case with a safe outcome, a missing translation key
that falls back visibly, an imperfect message text, a missing test for a non-critical path, a small
UI glitch (spacing, RTL alignment, dark mode contrast) that doesn't block the flow.

**Nit — a suggestion.** Nothing is wrong, it could be better: clearer naming, duplicated code that an
existing helper already does, a simpler structure, a better fit with the existing architecture
patterns, using a design-system token or component instead of a one-off style, readability, comments.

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
   always, `schema.md` when data is read or written, `design-system.md` and the task's screen design
   artboard when there is UI, and the Definition of Done in `docs/engineering/tasks/README.md`.
3. One existing slice the change resembles, end to end, to know the patterns the code should follow.

### 3. Run the checks

Run the project's checks as `implement-task` step 6 lists them: `composer check`, `npm run build`,
`npm run test:e2e`. A failure is a Major finding with its output. A check that can't run (Herd site not
reachable, missing tool) is reported under **Checks**, not counted as a pass. If `npm run build`
changes a generated file, report it (the change isn't complete without it) — don't keep or revert it.

### 4. Review

Go through the change file by file, then as a whole:
- **Task and specs:** each HOW step done as written; each acceptance criterion met and proven by a test;
  nothing outside Scope "In"; every rule in the cited PRDs and TDRs respected; new decisions recorded
  in their spec (Definition of Done item 6).
- **Correctness:** logic, error paths, null and empty cases, boundaries, transactions
  (`RunsInTransactions`), concurrency, migrations (reversible, matching `schema.md`).
- **Security and access:** Form Requests, policies and roles (PRD 03, TDR-009, TDR-010), activity log
  where the specs require it (TDR-011).
- **Architecture:** layers and contracts as `architecture.md` §5–§6 and the existing slices (DTOs,
  service and repository contracts, `ServiceLayerServiceProvider` bindings).
- **Frontend and design:** matches the Design artboard; design-system tokens and components; Arabic
  and English, RTL and LTR, light and dark (TDR-013, design-system.md); accessibility.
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
- **Verdict** is "Ready to commit" only with 0 Major findings and every check passed.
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
- [ ] Every finding verified, with `path:line` and the rule it breaks; nothing guessed; open points are
      under Questions.
- [ ] Each finding in the right group (Major / Minor / Nit) by the definitions above.
- [ ] The report gives the counts (X Major · Y Minor · Z Nit) and lists each group's findings.
- [ ] The user chose what to fix (everything, Major only, Major and Minor, nothing, or by number); only
      that was fixed, then the work was reviewed again.
- [ ] No code, spec or task changed, nothing committed or pushed, except what the user picked.
