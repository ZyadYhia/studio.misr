# T-015 — Owner Printing Report

| | |
|---|---|
| Status | Done |
| Last groomed | 2026-12-29 |
| Type | Feature |
| Depends on | T-012, T-025 |
| Related | T-013 (search: same dates and "show more"), T-016 (history: wrong filters) |
| References | PRD 00 D9, D16; PRD 02 D2-33, D2-34, D2-45, D2-46, D2-53, D2-57, D2-58; PRD 03 D3-13, D3-41, D3-45, D3-54, permission table ("View printing report"); architecture.md §4 "Printing report", §5 (time); schema.md `print_events`, `entries.created_at`; design-system.md DS-24, DS-25, DS-35, DS-42, DS-43; TDR-010, TDR-014, TDR-018 |
| Design | [Printing report](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Report) — screen designs canvas, added 2026-12-17. **Every state:** [T-015 · تقرير الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T015) — screens by task (each state, dark, English, phone width). **In the workflow:** [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-29 (D2-58):** empty date fields and the wrong-range line, «عرض المزيد» under the names, and a period with no printings, on all three canvases; Approved by the user on 2026-12-29. |

## WHAT — the problem

The studio owner can't see how many photos were printed, in total and per staff member, for a day or a date range (PRD 00 D16).

## WHY — why it matters, and why now

PRD 00 D16 puts the owner report in the first version. It comes after T-012, the first screen where staff mark photos printed: its live test needs that button (decided with the user on 2026-12-29).

## HOW — how we will solve it

### Outcome

The studio owner (and super admin) see how many photos were printed, in total and per staff member, for any day or date range, with the customer names printed, which they can hide.

### Scope

In:
- Report screen: period picker, total, per-staff breakdown, customer names that can be hidden.
- Live refresh while open.

Out:
- Any other report or export (exporting customer mobiles is out of the first version, PRD 00 D15).

### Data changes

None. Reads `print_events` only, not `activity_log` (schema.md `print_events`).

### Steps

1. **Access** (D16): permission "View printing report" — owner and super admin only. Staff and "عميل" can't open it or receive its updates. **Added (2026-12-29):** the check is the permission, never the role name (TDR-010), so a role given it later opens the report too.
2. **Source** (schema.md): counts `print_events` rows with `action = printed`. Reads from this table, not from `activity_log`. **Added (2026-12-25, D2-53):** there is one row per **photo**, so the report counts photos: an entry with 3 photos printed counts 3.
3. **Period** (D16): a single day (today, yesterday, any day) or a range (e.g. last 7 days). **Added (2026-12-25, decided with the user):** "آخر 7 أيام" is today and the 7 days before it (8 Cairo days), as in search (PRD 02 D2-46). Days are Cairo days, converted to UTC for the query (architecture.md §5).
4. **Total** printed in the period; **per staff member** (main view), by `print_events.user_id`. Every printing counts, including reprints after a switch back to "not printed" (D2-34). With a shared staff account the count is for that account as a whole (D3-13).
5. **Customer names** (D16): ~~the owner can choose to also see the customer names that were printed in the period.~~ **Changed (2026-12-29, D2-58 a):** the names printed in the period show when the report opens, and the owner can hide them. **Added 2026-12-16 (D16, PRD 02 D2-45):** the names list has a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً", newest first by default, ordered by when the entry's data was entered (`entries.created_at`); returns to newest first when the report is opened again. **Added (2026-12-25, D16):** one row per photo printed, with its photo number. **Changed (2026-12-29, D2-58 b):** one row per **printing**: a photo printed twice has two rows.
6. **Layers:** Form Request (period + permission) → controller → `PrintReportService` (contract) → `PrintEventRepository` aggregate queries; results as output DTOs.
7. **Live updates** (TDR-018): when a print event happens, an open report refreshes. **Added (2026-12-29):** `useLiveReload` on the `entries` channel, event `.print_status.changed`.
8. Tests: Pest for an entry with several photos (counts each photo, partly printed counts only the printed ones), "آخر 7 أيام" (first day included, the day before it not), single day and range (Cairo boundaries, including a day crossing UTC midnight), totals, per-user counts with reprints, shared account, names shown at first and hidden, names order (newest first by default, oldest first when chosen), permissions; Vitest for the period picker and the tables; Playwright for: staff marks entries printed → owner's report shows the new counts.

**Added (2026-12-17, T-021):** the route `/reports/printing` (name `reports.printing`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

**Added (2026-12-29, grooming, PRD 02 D2-58):**

9. **Access in code:** a new `PrintEventPolicy::viewAny()` for "View printing report", checked in the Form Request; the placeholder's `can:` middleware goes (architecture.md §4).
10. **Period:** an enum (today, yesterday, last 7 days, a day, a range), kept in the page's address by name, so today, yesterday and the last 7 days move at midnight (`useNewDayReload`). A day or a range without a date keeps the numbers shown before. A wrong value is left out with the line and texts of PRD 03 D3-54, the way `ListActivityRequest` does it, and the report shows today.
11. **Queries:** `PrintEventRepository` has only `createForPhotos()`; add the count per user in a UTC period (`action = printed`, highest first, then by name) and the page of names (photo number, entry, user), ordered by `entries.created_at`, then the print event's `id`. The total is the sum of the counts. No index is added: `print_events` is small (schema.md is unchanged).
12. **Names:** 50 at a time; the live reload and the new-day reload keep as many as the screen shows. The tick only hides them on the page and is not saved.
13. **Everyone who printed** is listed by the name of their account, also a disabled one (accounts are never deleted).
14. **Entry time:** `dayText()` of the waiting list, shared with T-012 and T-013, with the time.
15. **Tests outside this task that use the placeholder:** `tests/e2e/navigation.spec.ts` expects the `placeholder` page after the owner and the super admin log in. `NavigationTest` and `BackupNoticeTest` open this URL and must still pass. This is the last placeholder once T-012 and T-013 are built; the task that removes the last one also removes `placeholder.tsx`, the `$placeholder` helper and its test.
16. Tests, added to step 8: Pest for a photo printed twice (two rows, counts 2), a photo set back later (row stays), the next 50 names, everyone who printed (owner, disabled account), counts adding up to the total, "from" alone, "to" alone, a backwards range and a wrong date (today, with the line), a period with no printings; Vitest for the empty fields, the line, hiding the names, «عرض المزيد» and the empty period; Playwright marks printed from the ready list of T-012.

## Decisions taken while planning

Decided with the user on 2026-12-25: the report counts photos, not entries, and "آخر 7 أيام" is the same as in search. Recorded in PRD 00 D16, PRD 02 D2-53.

Decided with the user on 2026-12-29 while grooming; recorded in PRD 02 D2-58 unless said otherwise:

- **Names** show when the report opens (a). Also PRD 00 D16.
- **One row per printing** (b), 50 at a time (c).
- **Everyone who printed in the period** is listed, staff or studio owner (d).
- **Dates** as in search; a wrong date shows today's numbers under the line (e).
- **No printings:** 0 and one line (f). Also DS-43.
- **Midnight** moves today's report to the new day (g).
- **T-015 waits for T-012**, so its live test uses a real screen. Recorded here and in the index.

**Decided while building (2026-12-30, with the user)**, recorded in PRD 02 D2-58 i, j:

- **The line under the period** names the month once for a range inside one month, and writes a range of one day like a single day.
- **Emptied date fields keep the numbers shown**, also after a day or a range was chosen; the prototype went back to today or the last quick pick.

**Found while building (2026-12-30):** the report also reloads on `.entry.updated` (TDR-018, added with T-014 after this task was groomed), so a corrected name or photo number shows at once. This adds to step 7.

**Found in the review (2026-12-30):** the day summer time starts has no midnight in Cairo (Friday 24 April 2026 starts at 01:00), so the days around it are taken from the start of their own day (`PrintReportService::moveDays()`).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Only owner and super admin can open the report — tested. *Proof:* `PrintReportTest` "opens for the owner and the super admin, on today", "is refused for staff", "sends «عميل» back to the customer form", "opens for any role with «View printing report»".
- [x] Any single day or range, on Cairo days — tested. *Proof:* `PrintReportTest` "counts whole Cairo days", "counts whole days around the start of summer time".
- [x] Total and per-staff counts of photos, each photo of an entry on its own, reprints counted every time — tested. *Proof:* `PrintReportTest` "counts photos, every printing of them, and no set back", "keeps a printing whose photo was set back later".
- [x] ~~Customer names shown only when the owner chooses~~ **Changed (2026-12-29):** customer names show when the report opens and can be hidden (D2-58 a) — tested. *Proof:* Vitest `reports/printing` "hides them, with the sort, and shows them again"; `report.spec.ts` "the names can be hidden".
- [x] One row per printing, 50 at a time with «عرض المزيد» (D2-58 b, c) — tested. *Proof:* `PrintReportTest` "counts photos, every printing of them", "shows 50 at a time, with the total of all"; Vitest `reports/printing` "asks for the next 50 of the same report".
- [x] Everyone who printed in the period is listed, and their counts add up to the total (D2-58 d) — tested. *Proof:* `PrintReportTest` "lists everyone who printed, the highest count first, then by name".
- [x] Empty date fields change nothing, one end of a range is enough, no future day, and a wrong date shows today with its line (D2-58 e) — tested. *Proof:* `PrintReportTest` "«from» alone", "«to» alone", "shows today under the line for a wrong value", "for a backwards range"; Vitest `reports/printing` "keeps the report when the day is emptied", "takes no day after today".
- [x] A period with no printings shows 0 and its line (D2-58 f) — tested. *Proof:* `PrintReportTest` "a day with no printings"; Vitest `reports/printing` "says so when nothing was printed".
- [x] Today's report moves to the new day at midnight (D2-58 g) — tested. *Proof:* `PrintReportTest` "moves the quick picks to the new day at midnight"; Vitest `reports/printing` "asks for the new day".
- [x] Customer names sort dropdown, newest first by default, by entry time — tested. *Proof:* `PrintReportTest` "sorts by when the entry was entered, newest first".
- [x] Report refreshes live on new print events — tested. *Proof:* `report.spec.ts` "the open report counts a photo as soon as staff mark it printed"; Vitest `reports/printing` "stays live, for printings and corrected entries".
- [x] Definition of Done (tasks/README.md) met. *Proof:* `composer check` parts, `npm run build` and `npm run test:e2e` pass; the 9 states of the T-015 board compared with the built screen.

## Change log

- **2026-12-29** — Groomed: depends on T-012; names shown when the report opens, one row per printing (step 5); steps 9 – 16 and five acceptance criteria added. Specs: PRD 00 D16; PRD 02 D2-58; TDR-018; design-system.md DS-43.
- **2026-12-25** — Counts photos (step 2), "آخر 7 أيام" defined (step 3), one names row per photo (step 5). Decided with the user. Specs: PRD 00 D16; PRD 02 D2-46, D2-53.
- **2026-12-16** — Added the sort dropdown to the customer names list, newest first by default, by `entries.created_at` (step 5). Specs: PRD 00 D16; PRD 02 D2-45; design-system.md DS-24.

## Grooming log

### 2026-12-29

- Baseline: planned on 2026-12-12, last changed on 2026-12-25 (commit `ec091b3`).
- Stale since baseline: T-025 and T-036 are Done, so the rows and the live event exist with their names; search got its date rules (PRD 02 D2-57).
- Conflicts found: the design opens with the names shown, the specs said only when chosen; the design opens the date fields filled in; nothing said what a reprint, a long list, a wrong date or a period with no printings shows; the live test needs a screen that no "Depends on" task gave.
- Code checked: exists and fits: `print_events` and its migration, `PrintEvent`, `PrintAction`, `PrintEventFactory`, `PrintStatusService` (one row per photo), `PrintStatusChanged`, `Permission::ViewPrintingReport` (also on the `entries` channel), `Screen::PrintingReport`, the `/reports/printing` route, `SortOrder`, `useLiveReload`, `useNewDayReload`, `ListActivityRequest` (pattern). Missing, built here: the policy, Form Request, controller, `PrintReportService`, two repository queries, DTOs, page and translations.
- Impact on current code: `routes/web.php`; `PrintEventRepository` and its contract (`PrintStatusTest` has a fake of it that needs the new methods); `ServiceLayerServiceProvider`; `dayText()`; `NavigationTest`, `BackupNoticeTest`, `tests/e2e/navigation.spec.ts`; `lang/{ar,en}`; generated TypeScript types. No migration.
- Decided with the user: see "Decided with the user on 2026-12-29" above.
- Still open: none. The user approved the design change on 2026-12-29.
- Result: Groomed, no open questions. Ready to build once T-012 is Done.
