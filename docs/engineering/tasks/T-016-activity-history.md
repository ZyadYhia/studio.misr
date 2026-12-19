# T-016 — Activity History Screen

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-004, T-006, T-007 |
| Related | T-004 (`ActivityLogService`), T-006, T-008 – T-014, T-018, T-024, T-025 (write the log rows) |
| References | PRD 02 D2-36; PRD 02 D2-45; PRD 03 D3-12, D3-23, D3-24, D3-36 and the permission table ("View edit history"); architecture.md §4 "Activity history", §5 (activity log, time); schema.md `activity_log`; TDR-010, TDR-011, TDR-013, TDR-018 |
| Design | [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) — screen designs canvas, added 2026-12-17. **Every state:** [T-016 · سجل النشاط](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T016) — screens by task (each state, dark, English, phone width). **In the workflow:** [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Every action is recorded (TDR-011), but the studio owner and the super admin have no screen to see the activity history: who did what, when, from which device, with old and new values (PRD 03 D3-23, D3-24; PRD 02 D2-36).

## WHY — why it matters, and why now

PRD 00 D9 and PRD 03 D3-23 give the owner the activity history; without a screen the recorded rows can't be used.

## HOW — how we will solve it

### Outcome

The studio owner and the super admin can open the activity history and see every recorded action in the system (who, when, from which account / device, and the old and new values), updated live. Staff and "عميل" can't see it.

### Scope

In:
- The activity history screen (read only) over the rows written by `ActivityLogService` (T-004) from every feature task.
- Translated, readable action names in Arabic and English.
- Live updates while the screen is open.

Out:
- Writing log rows: each feature task already logs its own actions through `ActivityLogService` (T-004, T-006, T-008 – T-014, T-018, T-024, T-025).
- Pruning old rows: everything is kept forever (TDR-011).
- Debugging / monitoring tools (TDR-012, deferred).

### Data changes

None. Reads `activity_log` (schema.md).

### Steps

1. **Access** (D3-23): permission "View edit history" — owner and super admin (super admin passes every check, TDR-010). Checked in the Form Request through a policy. Staff and "عميل" get a 403 and are not authorised on the history channel (T-007).
2. **Read only:** no route or button edits or deletes a log row (TDR-010 consequence: things nobody may do have no feature at all).
3. **What each row shows** (D3-24, TDR-011):
   - the action (entry created, photo number added / corrected, marked printed / not printed, entry edited, log in / log out / failed login / lockout, account created / disabled / re-enabled / PIN reset, settings changed, failed backup),
   - who did it and their role,
   - when — shown in **Cairo time** (architecture.md §5),
   - account / device, IP address, browser / user agent,
   - the subject (e.g. the entry and its photo number(s)) when there is one,
   - **old and new values** for changes, field by field.
4. **Readable actions** (TDR-013): log rows store a stable action key; the screen shows its translation from the Laravel lang files (`lang/ar/activity.php`, `lang/en/activity.php`). Field names in old / new values are translated the same way. Caption values (names, extra info) are shown as stored, not translated.
5. **Order, filters and paging** (D3-36): newest first by default; **added 2026-12-16 (D2-45):** a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" by when the action happened (`activity_log.created_at`), kept with the filters while paging, newest first again when the screen is opened; **50 rows per page** with next / previous. Filters: **user**, **action type**, **date or date range** (Cairo days, converted to UTC for the query), **photo number** (rows whose subject is an entry with a photo number containing what was typed). Filters combine and are kept while paging.
5b. **History of one entry** (D3-36): a "history" link on each entry in search results (T-013) and on the edit screen (T-014), shown only to users with "View edit history", opens this screen filtered to that entry.
6. **Layers** (architecture.md §6): Form Request → controller → `ActivityHistoryServiceContract` → service → `ActivityLogRepositoryContract` → repository (the only reader of `activity_log`); rows go to the page as output DTOs with generated TypeScript types. `ActivityLogService` stays the only writer (T-004).
7. **Live updates** (TDR-018): when a new log row is committed, an open history screen refreshes (partial Inertia reload through the T-007 hook). Broadcasting follows the shared after-commit, catch-and-log mechanism.
8. **Navigation:** the history link appears only for users with the permission (the UI hides it; the server still checks).
9. Tests:
   - Pest: permission (owner / super admin allowed; staff and "عميل" refused, including the channel); every TDR-011 field returned; times converted to Cairo; old / new values; no write routes exist; DTOs only (no models) reach the page.
   - Vitest: row rendering in Arabic (RTL) and English (LTR), old / new value display.
   - Playwright: staff edits an entry → owner opens the history and sees the edit with old and new values; staff can't open the history.

**Added (2026-12-17, T-021):** the route `/activity` (name `activity.index`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Order and paging** (open question 1): newest first, 50 rows per page with next / previous. Recorded in PRD 03 D3-36.
- **Filters** (open question 2): user, action type, date or date range (Cairo days), photo number. Recorded in PRD 03 D3-36.
- **History of one entry** (open question 3): yes — a "history" link on the entry (search results and edit screen), shown only with "View edit history", opens the history filtered to that entry. Recorded in PRD 03 D3-36.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Only owner and super admin can open the history or receive its updates — tested.
- [ ] Every row shows the action, who, role, Cairo time, account / device, IP, user agent and old / new values where relevant — tested.
- [ ] Actions and field names are translated in Arabic and English; RTL / LTR correct.
- [ ] No way to edit or delete a log row exists.
- [ ] The screen updates live on new actions — tested.
- [ ] Sort dropdown switches newest / oldest first, kept while paging — tested.
- [ ] Newest first by default, 50 rows per page; filters by user, action type, date / range and photo number work alone and combined — tested.
- [ ] The per-entry "history" link shows only that entry's rows and only to users with the permission — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-16** — Added the sort dropdown, newest first by default, by when the action happened (step 5). Specs: PRD 02 D2-45; PRD 03 D3-36; design-system.md DS-24.

