---
name: qa-workflow
description: QA-test a whole workflow WF-XX (e.g. "print the day's photos") from start to finish in a real browser, across all the tasks it is made of, from its file in docs/engineering/workflow-tests/. It first checks that every task the workflow depends on is Done; if even one is To do, In progress or anything else, it does not test, and says which tasks are missing. Then it checks the file against the current PRDs, TDRs, tasks and the three design canvases, runs every step, test case, acceptance criterion and design state on the local site, and reports what goes against them with steps to reproduce and screenshots. Use when the user asks to QA, test or verify a workflow or a full flow, asks which workflows are ready to test, or says "/qa-workflow WF-XX". For one task use qa-task. It tests and reports only; it fixes nothing the user did not pick.
---

# QA a workflow in the browser

`qa-task` checks one task. This skill checks that the tasks work **together**: a person starts at the
first step of a workflow and reaches its end, passing through the screens of several tasks, with the
right data, permissions and live updates at every hand-over.

The workflows are the files in `docs/engineering/workflow-tests/` (index: its `README.md`). Each has its
steps, the tasks it depends on, its acceptance criteria, its test cases and its design states.

## Hard rules

1. **All tasks Done, or no QA.** A workflow is tested only when **every** task in its "Tasks it depends
   on" is **Done** (step 1). One task with any other status stops the skill before any test: no partial
   run, no "the rest of it", also when the user asks to go on. Offer `/qa-task` for the tasks that are
   Done instead.
2. **The rules of `qa-task` apply.** Read `.claude/skills/qa-task/SKILL.md` first and follow its Hard
   rules and its "Asking the user" section as they are: test only, expected results from the documents
   and never from the app, a Pass is something you saw, failures reproduced, local site only, local data
   protected, designs from the three canvases only, every unclear point asked. Where it says "task",
   read "workflow". This file says only what is different.
3. **The workflow file is the plan, not the source.** Its expected results come from the documents it
   cites. When the file and its source disagree, the source wins (step 2).
4. **Run it as a flow.** The steps run in order, on the same records, from the workflow's start to its
   end. Don't create a later state by hand when the step before it can produce it. Data made with
   `tinker` is only for what time doesn't allow (an entry saved yesterday or 11 minutes ago).

## Agents

This skill asks for these agents to be used. The rules in the Agents section of `qa-task` apply here too:

| Step | Agent | What it does for you |
|---|---|---|
| 1, "which are ready?" | `status-checker` | The status of every task in both places, for all the workflows. For one workflow, check it yourself |
| 2 | `spec-drift-finder` and `design-reader`, together | What in the workflow file is out of date, and the design states of its board. Start them only after step 1 passed |
| 3, before the brief | `test-plan-checker` | Finds missing steps, hand-overs and cases |
| 5, design states | `design-checker` | The states that only need looking at, **after** the main run, on the records it made |
| 5, when a step or case fails | `bug-investigator` | In the background, one per independent failure, while you go on. Ask it which task the problem belongs to |
| 7, after the sheet is updated | `status-checker` | Reads the workflow's row back |

- **You do the main run yourself**, in order, never split between agents: it checks that one person's work
  reaches the next.
- Fixes are new tasks (`/plan-task`): `bug-fixer` is used only for a task that isn't merged yet.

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

### 1. Check that the workflow is ready

1. Take the workflow from the user's message (`WF-04`, or a name that matches one in the index). If it
   isn't clear, show the index with what is ready (point 5) and ask.
2. Read its file, and list the tasks in "Tasks it depends on".
3. Read each task's status in **both** places: its row in `docs/engineering/tasks/README.md` and the
   Status row of its own file. It counts as Done only when both say **Done**. If they disagree, it isn't
   Done: say so and ask which is right. The Status column in the workflow file only repeats them: never
   decide from it alone, and if it is different, say so in the report and offer to correct it.
4. **If any task isn't Done, stop here** and report, without opening the browser:

   ```
   WF-XX <title> — can't be tested yet
   Done: N of M tasks
   | Task not Done | Status | What the workflow needs from it | Waits for |
   Next: <the first of these tasks whose own dependencies are all Done>
   ```
5. When the user asks which workflows are ready, do points 2 and 3 for every file and give one table:
   workflow, ready or not, the tasks missing. Nothing is tested.
6. Check that the code on disk contains all those tasks: `git branch --show-current`, `git status`,
   `git log`. A task Done on a branch that isn't here can't be tested here: ask before switching. Note
   the branch, the commit and any uncommitted changes.

### 2. Check the file against its sources

The file may be older than the documents. Before using it:

1. Read every reference it cites (PRD, TDR, design system) at that section, the acceptance criteria and
   "Decided while building" notes of its tasks, and its board in the *screens by workflow* canvas with
   the screens it shows (how to read them: `implement-task`, "The design canvases"). Struck-through text
   no longer counts.
2. Compare: a rule that changed, a step or a frame that was added or removed, a text that is different, a
   new task that now belongs to the workflow.
3. A clear difference: use the source's version in the plan, mark it "file out of date", and offer in the
   report to correct the file. Don't edit it without a yes. A **new task the workflow needs** goes back
   to step 1: it must be Done too.
4. Two sources that disagree, and every line in the file's **Open questions**: ask the user now, together
   with every other question found while preparing.

### 3. Write the run's plan

Save it as `storage/app/qa/WF-XX/plan.md` (git ignores this folder; screenshots go beside it). It has:

1. **The main run:** the file's Steps table, each step with who does it, in which browser, the values to
   type, and what must be seen.
2. **Every test case** of the file, with exact values, in an order that lets one case prepare the next.
3. **Every design state** of the file (`DC-…`), placed where the run reaches that state.
4. **The hand-overs:** for each step where the work goes from one screen, person or task to the next:
   the same record arrives, with the same data, for the right roles only, live where TDR-018 says so.
   Add a case for any hand-over the file doesn't cover, with its source.
5. **The coverage table:** every step, acceptance criterion, test case, design state and hand-over → its
   result. A line with no case means the plan isn't ready.

Then brief the user, short and in their language: what the workflow is for, the steps in order, the roles
and browsers, how many cases, what can't be tested in the browser. The brief isn't an approval step.

### 4. Prepare the site

As `qa-task` step 5. Also:
- Most workflows need several people at once. Use one browser context per person (`qa-task` step 6, "Two
  users at once"), and keep them open through the run, so live updates are really seen.
- Name every record so it is easy to find, and write down its ID.
- Follow the note at the top of the workflow file, if it has one: a setting to write down first, accounts
  not to touch.
- **Method "Sail setup"** (WF-15): never run it on the Herd site or on the studio's host. If there is no
  separate Sail setup with test data, those cases are **Blocked**.

### 5. Run it

1. **The main run first**, from the first step to the last without a break. If it can't reach the end,
   note the step where it stops, reproduce it, and carry on only with the cases that don't need the rest.
2. Then the other test cases and the design states, as `qa-task` step 6 says (texts word for word, reload,
   console and failed requests, a screenshot of each design state and each failure).
3. **Automated test** cases: run only the named task's test (`php artisan test --filter=…` or its Vitest
   file), and write "by automated test". Don't run `npm run test:e2e` while testing.
4. Write each result in `plan.md` at once.

If you stop part-way, continue later on the same build only; if the code changed, start again.

### 6. Clean up

As `qa-task` step 7: settings put back, only your own records and processes removed, `git status` as it
was. Entries are never deleted in the app; remove the QA ones by ID in the local database only, with their
photo numbers, print events and activity rows. What can't be removed safely is named in the report.

### 7. Report

Write it in the user's language, save it as `storage/app/qa/WF-XX/report.md`, and give it in the chat:

```
QA — WF-XX <title>
Build: <branch> @ <commit>, uncommitted changes: yes/no · <site> · <date>
Tasks: M of M Done (T-…)

Verdict: Passed / Failed / Incomplete
Main run: reached the end / stopped at step N
Test cases: N · X passed · Y failed · Z blocked or not run
Acceptance criteria: A of B met · Design states: C of D match
Findings: X Major · Y Minor · Questions: Q

Steps
| # | Step | Result | Task |

Acceptance criteria
| # | Criterion | Result | Test cases |

Findings
B1 (Major) <what is wrong, in one line>
   Step: <number> · Task: <T-XXX the problem belongs to, or "between T-XXX and T-YYY">
   Where / Steps / Expected (source) / Actual / Evidence · seen N of N times

Design: each state → matches / differs (finding) / not checked (why)
Workflow file out of date: each line, and what its source says
Questions: each one, with its answer or "not answered"
Not tested: each case, and why
Left behind: test data that couldn't be removed
```

- **Major / Minor** and the verdict as in `qa-task` step 8. A workflow that can't be finished from start
  to end is always **Failed**. *Passed* needs the main run finished, every case run, every criterion met
  and no Major.
- Name the task a finding belongs to only when you confirmed it.
- Show the user the screenshots of the failures.
- **Update the Google Sheet, always:** right after the report is saved, and before asking the user
  anything, write the run in the workflow's row of **By workflow**: the result (column I), the date (J)
  and the tasks it was tested with (K), as "Google Sheet" in `docs/engineering/tasks/README.md` says.
  This is done for every run, also when nothing changed since the last one. The colours come from the
  sheet itself: never colour a cell by hand, and never write in «الوضع» (H), which is a formula.
  Then read columns H – K back and check that «الوضع» says what the run found:

  | The run | Result (I) starts with | «الوضع» (H) | Colour of H and I |
  |---|---|---|---|
  | Passed, with no finding at all | `نجحت:` | نجحت | Green |
  | Passed, with Minor findings | `نجحت بملاحظات:` | فيها مشاكل | Red |
  | Failed | `فشلت:` | فيها مشاكل | Red |
  | Incomplete, with findings | `ناقصة:` | فيها مشاكل | Red |
  | Incomplete, with no finding | `ناقصة:` | تحت المراجعة | Yellow |

  If «الوضع» says something else, correct I or K, not H. If the sheet can't be written, tell the user
  which cells are left. Tell the user the new «الوضع» with the report.

**Then let the user decide.** Every task here is Done, so a fix is new work. With findings, ask with
`AskUserQuestion`, with the counts in the question: plan the fixes as new tasks with `/plan-task` (all of
them, Major only, or picked by number) · do nothing now. A task whose work isn't merged yet can be fixed
on its branch, as `qa-task` says. After the fixes, run the whole workflow again, not only the failed cases.

## Self-check before finishing

- [ ] Every task the workflow depends on was Done in the index and in its own file, before anything was
      tested; otherwise nothing was tested and the missing tasks were listed.
- [ ] The file was compared with its sources, and its open questions were asked.
- [ ] The main run was done in order, on the same records, from start to end.
- [ ] Every test case, acceptance criterion, design state and hand-over has a result.
- [ ] Every Pass was seen, or is marked "by automated test"; every failure was reproduced.
- [ ] The result, date and tested tasks are in the workflow's row of the Google Sheet, and «الوضع» read
      back is the right one for this run (green, yellow or red), or the user was told which cells are left.
- [ ] Settings restored, own test data removed or listed, code, specs and workflow files unchanged.
