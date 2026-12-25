# T-015 — Owner Printing Report

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-025 |
| Related | T-012 (ready list) |
| References | PRD 00 D9, D16; PRD 02 D2-33, D2-34, D2-45, D2-46, D2-53; PRD 03 D3-13, permission table ("View printing report"); architecture.md §4 "Printing report", §5 (time); schema.md `print_events`, `entries.created_at`; design-system.md DS-24; TDR-010, TDR-018 |
| Design | [Printing report](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Report) — screen designs canvas, added 2026-12-17. **Every state:** [T-015 · تقرير الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T015) — screens by task (each state, dark, English, phone width). **In the workflow:** [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The studio owner can't see how many photos were printed, in total and per staff member, for a day or a date range (PRD 00 D16).

## WHY — why it matters, and why now

PRD 00 D16 puts the owner report in the first version.

## HOW — how we will solve it

### Outcome

The studio owner (and super admin) see how many photos were printed, in total and per staff member, for any day or date range, with the option to see the customer names printed.

### Scope

In:
- Report screen: period picker, total, per-staff breakdown, optional customer names.
- Live refresh while open.

Out:
- Any other report or export (exporting customer mobiles is out of the first version, PRD 00 D15).

### Data changes

None. Reads `print_events` only, not `activity_log` (schema.md `print_events`).

### Steps

1. **Access** (D16): permission "View printing report" — owner and super admin only. Staff and "عميل" can't open it or receive its updates.
2. **Source** (schema.md): counts `print_events` rows with `action = printed`. Reads from this table, not from `activity_log`. **Added (2026-12-25, D2-53):** there is one row per **photo**, so the report counts photos: an entry with 3 photos printed counts 3.
3. **Period** (D16): a single day (today, yesterday, any day) or a range (e.g. last 7 days). **Added (2026-12-25, decided with the user):** "آخر 7 أيام" is today and the 7 days before it (8 Cairo days), as in search (PRD 02 D2-46). Days are Cairo days, converted to UTC for the query (architecture.md §5).
4. **Total** printed in the period; **per staff member** (main view), by `print_events.user_id`. Every printing counts, including reprints after a switch back to "not printed" (D2-34). With a shared staff account the count is for that account as a whole (D3-13).
5. **Customer names (optional)** (D16): the owner can choose to also see the customer names that were printed in the period. **Added 2026-12-16 (D16, PRD 02 D2-45):** the names list has a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً", newest first by default, ordered by when the entry's data was entered (`entries.created_at`); returns to newest first when the report is opened again. **Added (2026-12-25, D16):** one row per photo printed, with its photo number.
6. **Layers:** Form Request (period + permission) → controller → `PrintReportService` (contract) → `PrintEventRepository` aggregate queries; results as output DTOs.
7. **Live updates** (TDR-018): when a print event happens, an open report refreshes.
8. Tests: Pest for an entry with several photos (counts each photo, partly printed counts only the printed ones), "آخر 7 أيام" (first day included, the day before it not), single day and range (Cairo boundaries, including a day crossing UTC midnight), totals, per-user counts with reprints, shared account, names on / off, names order (newest first by default, oldest first when chosen), permissions; Vitest for the period picker and the tables; Playwright for: staff marks entries printed → owner's report shows the new counts.

**Added (2026-12-17, T-021):** the route `/reports/printing` (name `reports.printing`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

## Decisions taken while planning

Decided with the user on 2026-12-25: the report counts photos, not entries, and "آخر 7 أيام" is the same as in search. Recorded in PRD 00 D16, PRD 02 D2-53.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Only owner and super admin can open the report — tested.
- [ ] Any single day or range, on Cairo days — tested.
- [ ] Total and per-staff counts of photos, each photo of an entry on its own, reprints counted every time — tested.
- [ ] Customer names shown only when the owner chooses — tested.
- [ ] Customer names sort dropdown, newest first by default, by entry time — tested.
- [ ] Report refreshes live on new print events — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-25** — Counts photos (step 2), "آخر 7 أيام" defined (step 3), one names row per photo (step 5). Decided with the user. Specs: PRD 00 D16; PRD 02 D2-46, D2-53.
- **2026-12-16** — Added the sort dropdown to the customer names list, newest first by default, by `entries.created_at` (step 5). Specs: PRD 00 D16; PRD 02 D2-45; design-system.md DS-24.

