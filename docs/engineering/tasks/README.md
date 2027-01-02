# Tasks

Build tasks for the project, numbered `T-001`, `T-002`, … in the order they were planned. The build order follows **Depends on**: a task split off later gets the next free number (e.g. T-025 is built before T-012).
Tasks are **spec-driven**. Every task follows, and never contradicts:

1. the PRDs (`docs/prd/`) — business rules,
2. the TDRs (`docs/tdr/`) — technical decisions,
3. the engineering docs (`docs/engineering/`): `architecture.md`, `schema.md`, `design-system.md`.

A task never introduces a feature, screen, table, column, package or rule that isn't in those documents. If something is missing or unclear, it is asked and recorded in the right document **before** it is built. Each task lists its **References**; reviewing a task means checking it against every one of them.

**Planning a new task:** use the `plan-task` skill (`.claude/skills/plan-task/SKILL.md`). Rules:

- Tasks live only in this folder, as `T-XXX-short-title.md`, numbered in sequence.
- Every task has **WHAT** (the problem), **WHY** (why it matters and why now) and **HOW** (the technical steps).
- One problem per task; larger work is split into several tasks.
- No assumptions: anything the input and specs don't answer goes in **Open questions**.
- Specs move with the task: every rule a task adds, changes or removes is written into its PRD, TDR or engineering doc (with the task ID and date) before the task is written, for new tasks and for changes to existing features alike.
- Before planning, this index is checked for a task that already solves the same problem; if one exists, the user is asked what is different this time.
- Every task gets one row below with a one-line description of what it solves.

**Grooming a task before building it** (or when it may be stale): use the `groom-task` skill (`.claude/skills/groom-task/SKILL.md`). It checks the task against the current specs, its dependencies and the code that exists now, asks the user about anything stale or unclear, and records the answers in the specs and in the task's "Grooming log".

**Manual tests (added 2026-12-16):** a check that only the user can do by hand doesn't keep a task open: it gets a testing plan in `docs/action-to-be-taken/` and a line in [T-029](T-029-manual-testing-by-the-user.md) (TDR-014).

**Screen designs (added 2026-12-17, three canvases since 2026-12-19):** every task with a screen has a **Design** row linking its artboards in the three design canvases (design-system.md DS-31): the [screen designs](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV) (clickable screen), the [screens by task](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc) (every state of that task) and the [screens by workflow](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv) (where it sits in the studio's work). No other artifact is a design reference. The design comes first (DS-26): build the screen to match it; a built screen that doesn't match gets a new task. A new task that changes a screen or a user-visible flow and has no design gets one first, and waits for the user's approval of it before it is ready (`plan-task`).

**Building a task:** use the `implement-task` skill (`.claude/skills/implement-task/SKILL.md`). A task is **ready to build** when its status is **To do**, it has no open questions, and every task in its **Depends on** is **Done**. The work happens on a branch named `task-TXXX`, with the task **In progress**; it becomes **Done** only after `composer check`, `npm run build` and `npm run test:e2e` all pass. Any drift between the task, the specs and the code is asked, never assumed, and decisions taken while building are recorded in the specs and in the task.

**Reviewing a task:** use the `review-task` skill (`.claude/skills/review-task/SKILL.md`) after `implement-task` and before committing. It reviews the local, unpushed work against the task, the PRDs, the TDRs, the engineering docs and the screen designs, runs the checks, and reports findings as **Major** (must be fixed before committing), **Minor** (a light bug that can be fixed in a later PR) and **Nit** (a suggestion: code quality, architecture, design system). It changes nothing unless the user asks; the work is ready to commit only with 0 Major findings.

**QA testing a task (added 2026-12-22):** use the `qa-task` skill (`.claude/skills/qa-task/SKILL.md`) after `implement-task` (usually after `review-task` and before `finalize-task`), or later on a task that is already Done. It first writes the full test plan from the task, its PRDs and TDRs and its designs (every acceptance criterion, test scenario and design state) and gives the user a short brief of the task and the plan, then runs every case in the browser on the local site and reports what goes against them as **Major** or **Minor**, with steps to reproduce and screenshots. Anything the documents don't settle is asked, never assumed. It changes nothing unless the user asks.

**QA testing a workflow (added 2026-12-25):** the workflows the tasks make together are in [`docs/engineering/workflow-tests/`](../workflow-tests/README.md), one file each, with their steps, test cases, acceptance criteria and the tasks they depend on. The `qa-workflow` skill (`.claude/skills/qa-workflow/SKILL.md`) tests one from start to finish in the browser, **only when every task it depends on is Done**. A task that changes a workflow updates its file in the same change. **A task's status is written in three places that change together:** its own file, the index below, and every workflow file that lists it.

**Finalizing a task:** use the `finalize-task` skill (`.claude/skills/finalize-task/SKILL.md`) after `implement-task`. It checks `gh` is signed in, commits the work on the `task-TXXX` branch, pushes it, opens a pull request from the template and turns on Auto-fix: every CI failure and review comment is fixed with a new commit on the same branch. When every CI check is green, a reviewer has approved and the account may merge, it squash-merges the PR into `main` and tells the user.

## Google Sheet

The [task tracker sheet](https://docs.google.com/spreadsheets/d/1ZoPX4cg5mcWf93rC16Or7v2pgQUiPaxenSf9A3V4uCc/edit) («متابعة تاسكات Misr Studio») shows the same tasks for follow-up. The files in this folder are the source: if the sheet and a file disagree, the file wins and the sheet is corrected.

| Tab | What it shows | Written by |
|---|---|---|
| **Tasks** | Every task: what it depends on, status, whether it needs grooming, whether it is ready to build | Columns A – I by the skills; J – L are formulas |
| **By dependency** | The tasks left, the ones with the fewest missing dependencies first | Formulas only |
| **By workflow** | Every workflow: its tasks, how many are Done, what is missing, its state in colour, and the result, date and tasks of its last QA | Columns A – D and I – K by the skills; E – H are formulas |
| **Deployment** | The deployment tasks and workflows, done after the app is finished | Formulas only |

**Rule (added 2026-12-28):** whoever changes a task's status, dependencies or grooming in the `.md` files (the `plan-task`, `groom-task`, `implement-task`, `review-task` and `finalize-task` skills, or by hand) changes it in the sheet in the same step.

**How to update it,** with the Google Sheets connector (`get_values`, `update_values`), spreadsheet ID `1ZoPX4cg5mcWf93rC16Or7v2pgQUiPaxenSf9A3V4uCc`:

1. Read `Tasks!A3:L` and find the task's row by its ID in column A. Never rely on a row number from an earlier read.
2. Write only the cells that changed in that row:

   | Column | Value |
   |---|---|
   | A ID | `=HYPERLINK("<link to the task file on main>","T-XXX")` |
   | B التاسك | What the task does, one short line in Arabic |
   | C المرحلة | `تطوير`, `اختبار يدوي` or `ديبلويمنت` |
   | D بتعتمد على | The IDs in the index's "Depends on", as `T-001, T-002`; empty when there are none |
   | E Status | The status in the index, word for word |
   | F محتاجة groom؟ | `لأ`, `خفيف` (a few points), `كامل` (a full grooming) or `مؤجل` (after the app is finished) |
   | G آخر groom | The task's "Last groomed" date, `YYYY-MM-DD` |
   | H ملاحظات | What is still missing or open, in Arabic; cleared when it is settled |
   | I آخر تحديث | Today's date, `YYYY-MM-DD` |

3. A new task goes in the first row of **Tasks** whose column A is empty (the formulas are already there, down to row 83). A new workflow goes in the first empty row of **By workflow** (down to row 43), columns A – D; when a workflow's tasks change, its column D changes too. Never write in the formula columns or in the other two tabs.
4. **After every QA run of a workflow** (added 2026-12-30, decided with the user), the `qa-workflow` skill writes its result in the workflow's row of **By workflow**, found by its ID in column A. The new result replaces the old one:

   | Column | Value |
   |---|---|
   | I نتيجة آخر QA | One short line in Arabic that always starts with the verdict and the counts, in this form: `نجحت: 0 Major و0 Minor.` The verdict is `نجحت` (no finding at all), `نجحت بملاحظات` (passed with Minor findings), `فشلت` or `ناقصة`. After it, the test cases passed and the design states that match |
   | J تاريخ آخر QA | The date of the run, `YYYY-MM-DD` |
   | K التاسكات وقت آخر QA | An exact copy of column D at the time of the run. When D changes later (a fix was added), the workflow goes back to «تحت المراجعة» by itself |

   **The state and its colour** (added 2026-12-31, decided with the user). «الوضع» (H) is a formula, and the sheet colours it and the result (I) from their text, so no cell is coloured by hand:

   | الوضع | Colour | When |
   |---|---|---|
   | تحت المراجعة | Yellow | Every task is Done and the workflow waits for a QA run: it was never tested, its tasks changed since the last run, or that run was incomplete with no finding |
   | نجحت | Green | The last run passed with no finding, Major or Minor |
   | فيها مشاكل | Red | The last run failed or has any finding, Major or Minor. It stays red until the fixes are Done |
   | ناقصها تاسكات | Grey | A task isn't Done yet, and the last run has no finding |
   | بعد الأبليكيشن | None | A deployment workflow whose tasks aren't all Done |

   The result (I) keeps the colour of the last run itself: green, red, or yellow for an incomplete run with no finding.

5. Read the row back and check that it matches the files (for a QA result, the run's report).
6. If the connector isn't available, or the write is refused, finish the `.md` files, don't create another sheet, and tell the user which rows and cells still have to be updated.

## Index

| # | Task | Depends on | Status |
|---|---|---|---|
| [T-001](T-001-project-setup.md) | Create the project and base configuration | — | Done |
| [T-002](T-002-quality-and-testing-tooling.md) | Code quality and testing tooling | T-001 | Done |
| [T-003](T-003-database-schema.md) | Database schema: migrations, models, factories | T-001 | Done |
| [T-004](T-004-architecture-skeleton.md) | Architecture skeleton: service / repository layers, DTOs, permissions, activity log | T-002, T-003 | Done |
| [T-005](T-005-ui-foundation.md) | UI foundation: design tokens, fonts, RTL/LTR, light/dark, translations | T-001 | Done |
| [T-006](T-006-authentication.md) | Authentication: PIN / password login, sessions per role, lockout, starter-kit auth removed | T-004, T-005 | Done |
| [T-007](T-007-realtime-foundation.md) | Real-time foundation: Reverb + Echo, private channels, safe broadcasting | T-004, T-006 | Done |
| [T-008](T-008-accounts-management.md) | Accounts management: create / disable / re-enable other accounts, reset PINs | T-006, T-007 | Done |
| [T-009](T-009-settings-photo-number-prefixes.md) | Settings: photo number prefixes, one default | T-004, T-007 | Done |
| [T-010](T-010-customer-entry-form.md) | Customer entry form (tablet and staff PC) | T-005, T-006, T-007, T-009 | Done |
| [T-011](T-011-waiting-list-add-photo-numbers.md) | "Waiting for photo number" list and adding photo numbers | T-007, T-009, T-010 | Done |
| [T-012](T-012-ready-for-printing-list.md) | "Ready for printing" list, day by day, with buttons to mark the whole day printed or set it back | T-011, T-025 | Done |
| [T-013](T-013-search-and-copy.md) | Search and copy | T-011, T-012, T-025 | Done |
| [T-014](T-014-editing-entries.md) | Editing entries and correcting photo numbers | T-011, T-012, T-013, T-025 | Done |
| [T-015](T-015-owner-printing-report.md) | Owner printing report | T-012, T-025 | Done |
| [T-016](T-016-activity-history.md) | Activity history screen (owner, super admin) | T-004, T-006, T-007 | Done |
| [T-017](T-017-roles-and-permissions-management.md) | Roles and permissions management (super admin) | T-004, T-006, T-007, T-008 | Done |
| [T-018](T-018-daily-backups.md) | Daily backups to Google Drive, 30 days kept, upload retry, restore procedure | T-003, T-004 | Done |
| [T-019](T-019-studio-host-setup.md) | Studio host setup: Sail, Nginx + mkcert, Reverb, scheduler, LAN | T-001, T-006, T-007, T-018 | To do |
| [T-020](T-020-deployment-and-maintenance-message.md) | Updates on the studio host and the maintenance message | T-018, T-019 | To do |
| [T-021](T-021-navigation-and-home-page.md) | App navigation and home page per role | T-005, T-006 | Done |
| [T-022](T-022-studio-logo.md) | Studio logo and final brand red | T-005, T-006, T-021 | Done |
| [T-023](T-023-certificate-renewal.md) | Local HTTPS certificate renewal | T-019 | To do |
| [T-024](T-024-own-account-settings.md) | Own account settings: own name, username and (owner / super admin) login method | T-006, T-007 | Done |
| [T-025](T-025-print-status.md) | Print status: mark each photo printed / not printed (a dialog when the entry has several), one entry or several at once, `print_events` for the report | T-007, T-010, T-036, T-037 | Done |
| [T-026](T-026-failed-backup-notice.md) | Failed-backup notice for owner and super admin | T-007, T-018, T-021 | Done |
| [T-027](T-027-ci-checks-on-pull-requests.md) | CI on every PR: separate Backend lint, Frontend lint, Tests and E2E (Playwright) checks, required to merge | T-002 | Done |
| [T-028](T-028-pull-request-template.md) | Pull request description template: summary, task, type, changes, how to test, specs, checklist, screenshots, reviewer notes | T-002 | Done |
| [T-029](T-029-manual-testing-by-the-user.md) | Manual tests the user must do by hand (testing plans in `docs/action-to-be-taken/`), starting with the T-018 backup and restore tests | T-018 | To do |
| [T-030](T-030-login-screen-design.md) | Login screen matches its design: card with brand bar on the muted background; wrong-details and locked errors as Alerts above the form (DS-28) | — | Merged into T-032 (2026-12-19) |
| [T-031](T-031-app-shell-and-403-design.md) | App shell and 403 match their design: flat sidebar with active marker, header brand line, live-connection indicator, segmented language/theme controls, centred 403 (DS-27, DS-29) | T-007 | Merged into T-032 (2026-12-19) |
| [T-032](T-032-align-built-screens-with-designs.md) | Built screens match their designs: Arabic sidebar on the right, login card and Alerts, flat sidebar, header with live indicator, segmented controls, one-letter avatar with role, centred 403, tablet header, app name «Misr Studio» (DS-9, DS-18, DS-27 – DS-29, DS-31; replaces T-030, T-031) | T-005, T-006, T-007, T-021 | Done |
| [T-033](T-033-fix-roles-screen-qa-findings.md) | Fix the T-017 QA findings: role names that differ only in letter case are refused; unticked checkboxes visible in dark and light; roles, accounts, activity and settings screens match their designs; long role names stay inside their card and dialog (PRD 03 D3-57, D3-58; DS-34) | T-008, T-009, T-016, T-017 | Done |
| [T-034](T-034-match-tables-fields-and-badges-to-designs.md) | Accounts, activity history and settings match their designs: card background and corners of tables, account row on a phone, prefixes card title, select text size, field background in dark, badges (DS-35) | T-008, T-009, T-016, T-033 | Done |
| [T-035](T-035-keep-role-changes-when-seeding-again.md) | Running the roles seeder again keeps the super admin's changes to the studio owner and staff permissions (PRD 03 D3-59) | T-004, T-017 | Done |
| [T-036](T-036-print-status-per-photo-in-the-database.md) | Print status per photo in the database: moved from `entries` to `photo_numbers`, and `print_events` points to the photo | T-003, T-010 | Done |
| [T-037](T-037-one-live-event-for-several-history-rows.md) | One live `activity.recorded` event when one action writes several activity history rows | T-004, T-007, T-016 | Done |
| [T-038](T-038-review-dialog-closes-at-once-after-saving.md) | The «راجع البيانات قبل الحفظ» dialog closes at once after a successful save, on the tablet and staff PC forms, instead of emptying, turning Arabic and jumping while it fades out (DS-23; WF-01 QA finding) | T-010 | Done |
| [T-039](T-039-one-place-and-shade-for-every-dialog.md) | Every dialog opens in the middle of the screen over one grey shade, in the app and in the design canvases, instead of two places and three shades (DS-41; WF-01 QA) | T-008, T-009, T-010, T-011, T-017, T-025, T-038 | Done |
| [T-040](T-040-tablet-message-place-and-header-switch-size.md) | On the tablet, the English thank-you message sits next to its check icon, and the header's language and theme switches have the designed size; the canvases draw the chosen option in dark as built (DS-29, DS-37; WF-01 QA) | T-010, T-032, T-039 | Done |
| [T-041](T-041-caption-choice-fits-narrow-screens.md) | On a narrow screen the two caption options («نفس الكلام لكل الصور» / «كلام مختلف لكل صورة») sit one under the other instead of being cut off and making the page scroll sideways, on the customer and staff forms (DS-45) | T-010, T-040 | Done |
| [T-042](T-042-customer-form-title-height-and-banner-icon.md) | The customer form matches its design at the top: the tablet title has the drawn line height, so the form no longer sits about 8 px too low, and the check banner's icon sits beside the first line when the text takes two lines on a phone (DS-22, DS-34; WF-01 QA) | T-010, T-041 | Done |
| [T-043](T-043-alert-text-letter-spacing.md) | The text of every alert has the drawn letter spacing: the shared alert title sets its letters closer together, so the check banner on an English phone breaks its line at another word than the design (WF-01 QA) | T-010, T-042 | Done |
| [T-044](T-044-staff-form-banner-size-and-prefix-border.md) | The staff customer form matches its design: the check banner's text is 14 px on the PC instead of 16 px, and with no prefix chosen only the number has a red border, not the prefix list too (DS-22, DS-30; WF-02 QA) | T-010, T-014, T-043 | Done |
| [T-045](T-045-shell-and-field-looks-match-the-designs.md) | Six small looks match the designs: the light red ring of a field with an error, the arrow of a Select, the account button, the page name in the header, «Misr Studio» in the sidebar and the photo's number square (DS-29, DS-47; WF-02 QA) | T-010, T-032, T-044 | Done |
| [T-046](T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | Three small looks match the designs: the icon of the button that hides the menu, "Theme" as the English name of the light/dark switch, and the colour of «البادئة» while no prefix is chosen (DS-21, DS-29, DS-30; WF-01 and WF-02 QA) | T-005, T-032, T-045 | Done |
| [T-047](T-047-hide-mobile-on-the-waiting-list.md) | The "waiting for photo number" list and its add dialog show no mobile, and search names only, for a role without "See customer mobile" (PRD 02 D2-54 g; DS-48; WF-03 QA) | T-011, T-013, T-014 | Done |
| [T-048](T-048-history-row-with-the-same-photo-number-twice.md) | An activity history row of an entry with the same photo number twice no longer logs a React duplicate key error (WF-03 QA) | T-016 | Done |
| [T-049](T-049-hide-mobile-in-the-activity-history.md) | The activity history shows a changed mobile as «مخفي» / "Hidden", without its values, for a role without "See customer mobile" (PRD 03 D3-61; DS-48) | T-013, T-014, T-016 | Done |
| [T-050](T-050-a-late-live-answer-never-replaces-newer-data.md) | A live update whose answer arrives late no longer replaces newer data: a customer who just arrived stays on the waiting list, and one who just got their number doesn't come back; one live reload at a time on every live screen (TDR-018; WF-03 QA) | T-007, T-011 | Done |
| [T-051](T-051-fresh-data-after-back-or-forward.md) | After the browser's Back or Forward button, every live screen asks the server for its data again, instead of showing the old copy from the browser history until the next live update (TDR-018; T-050 review) | T-007, T-050 | Done |
| [T-052](T-052-whole-list-buttons-side-by-side-on-a-phone.md) | On a 390 px phone, «رجوع الكل لـ «لم تُطبع»» and «تمت طباعة الكل» sit side by side as designed, with 14 px text, instead of one under the other (DS-11, DS-38; WF-04 QA) | T-012 | Done |
| [T-053](T-053-toasts-as-wide-as-their-text.md) | Every toast is as wide as its text, so the message that a customer was skipped is on one line as designed instead of three (DS-40; WF-04 QA) | T-011, T-012, T-025 | Done |
| [T-054](T-054-toast-close-button-without-a-background-in-dark.md) | In dark, the close button of every toast has no black square behind it, as designed (DS-40; WF-04 QA) | T-011 | Done |
| [T-055](T-055-name-or-mobile-searches-all-days.md) | In search, a name or a mobile finds entries of all days at once, under «كل النتائج» and without «عرض الأقدم»; only a chosen date narrows it (PRD 02 D2-21, D2-27; DS-42; WF-05 QA) | T-013 | Done |
| [T-056](T-056-calendar-icon-of-a-search-result.md) | The calendar icon beside the date of a search result is the empty one of the design, not the one with dots (DS-12; WF-05 QA) | T-013 | Done |
| [T-057](T-057-search-result-header-on-one-line.md) | At 1280 px, the header of a search result with several photo numbers and a locked edit stays on one line as designed, instead of two (DS-42; WF-05 QA) | T-013, T-014, T-025 | Done |
| [T-058](T-058-search-marked-in-the-menu-on-the-edit-screen.md) | On the edit screen «البحث» is marked in the sidebar, as designed, also when the screen was opened from the waiting list (DS-29; WF-06 QA) | T-014, T-021, T-032 | Done |
| [T-059](T-059-breadcrumb-arrow-points-to-the-next-part.md) | In Arabic, the arrow between «البحث» and the page's name in the header points to the page's name, as designed, not back (DS-29; WF-06 QA) | T-014, T-032 | Done |
| [T-060](T-060-review-dialog-values-start-together.md) | In the review dialog, an extra info of digits only, such as «2026/2027», starts beside its label like the other values, on the customer form and the edit screen (DS-23; WF-06 QA) | T-010, T-014 | Done |
| [T-061](T-061-fields-fill-the-row-without-the-mobile.md) | On the edit screen without "See customer mobile", the two extra info fields fill the row instead of leaving the mobile's place empty (DS-44; WF-06 QA) | T-014 | Done |
| [T-062](T-062-print-control-for-a-number-just-typed.md) | On the edit screen, a photo number just typed has its own «لم تُطبع» / «تمت الطباعة» control before it is saved, so the last number and the print status of every photo are saved together (PRD 02 D2-42; DS-44; WF-06 QA) | T-014, T-025, T-036 | Done |

Statuses: **To do** · **In progress** · **Done** · **Blocked** (waiting on something outside the code). A task with open questions can't start until they are answered and recorded in the specs.

## Definition of Done (every task)

A task is done only when all of these are true:

1. Every item in its **Acceptance criteria** is met.
2. The code follows `docs/engineering/architecture.md` (layers, SOLID, no CRUD in controllers, validation and authorization in Form Requests, models never leave the service layer).
3. **Pint** passes, **Larastan** passes at `max`, **Oxlint** and **Oxfmt** pass, **TypeScript** compiles in strict mode (TDR-015) — once T-002 is done. Every commit goes through the **Husky pre-commit hook** (never skipped with `--no-verify`).
4. Tests written for the task pass: **Pest** (backend), **Vitest + React Testing Library** (components), **Playwright** (end-to-end flows) where the task has a user flow (TDR-014).
5. No fixed version numbers are introduced; every package is installed at its latest compatible version (TDR-001).
6. Any new decision taken during the task is recorded in the PRD / TDR / engineering doc it belongs to.
7. Nothing was built that isn't in the specs (no extra screens, tables, columns, packages or rules).
8. **(Added 2026-12-19.)** Every screen the task touches matches its designs in the three design canvases (design-system.md DS-26, DS-31): each state on the task's board in *screens by task*, checked in the same role, language, theme and width, and the flow as the *screens by workflow* board shows it.

## Task template

The full template (WHAT / WHY / HOW, decisions, open questions, acceptance criteria) is in the `plan-task` skill: `.claude/skills/plan-task/SKILL.md`. Tasks T-001 – T-023 were rewritten to it on 2026-12-12; their earlier Goal text is kept under HOW → Outcome.
