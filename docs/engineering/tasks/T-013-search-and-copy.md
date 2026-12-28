# T-013 — Search and Copy

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-011, T-012, T-025 |
| Related | T-014 (editing from a result) |
| References | PRD 00 D7, D14; PRD 02 D2-5 – D2-8, D2-11, D2-17, D2-20, D2-21, D2-25, D2-27 – D2-31, D2-42, D2-45 – D2-47, D2-53, D2-55; PRD 03 permission table ("Search and copy", "See customer mobile"); architecture.md §4 "Search & copy", §5 (time); design-system.md DS-24, DS-39; schema.md `entries`, `photo_numbers` (index on `number`); TDR-013, TDR-018 |
| Design | [Search & copy](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas, added 2026-12-17. **Every state:** [T-013 · البحث والنسخ](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T013) — screens by task (each state, dark, English, phone width). **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

While editing in Photoshop, staff can't find a customer's caption by photo number and copy its fields; they still retype the text (PRD 00 §1, §2 step 3; PRD 02 D2-5 – D2-8).

## WHY — why it matters, and why now

Finding a caption in seconds by searching is PRD 00 D14's definition of success; it is the step that removes the retyping.

It comes now in the build order because T-014 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

While editing in Photoshop, staff find a customer's caption in seconds by photo number (or name, mobile, date) and copy each field with one click, without changing anything.

### Scope

In:
- Search screen: photo number, name, mobile and date filters (single day, range, quick picks — added 2026-12-16); print-status filter; today first + "عرض الأقدم"; sort dropdown (added 2026-12-16).
- Result display with one copy button per field.
- Mark printed / not printed from a result (reusing T-025's action).

Out:
- Editing an entry from a result (T-014).

### Data changes

None. Reads `entries` and `photo_numbers` (index on `number`) (schema.md).

### Steps

1. **Access** (D2-30): permission "Search and copy" (staff, owner, super admin). The "عميل" account can't search.
2. **Photo number search** (D2-5, D2-17, D2-25): returns every entry with a photo number that **contains** what was typed, ignoring prefixes: "45" finds "45", "0045", "IMG_0045", "145", "450". Matched on `photo_numbers.number` (contains), per D2-25.
3. **Optional filters** (D2-5, D2-21, D2-28): name, customer mobile, and **date**. Name or mobile finds all matching entries, with or without a photo number. Date alone (nothing else typed) shows that day's entries (Cairo day). **Changed 2026-12-16 (D2-28, D2-46):** the date filter takes a single day or a **range (from – to)**, and has quick picks **"النهاردة"**, **"امبارح"**, **"آخر 24 ساعة"** (= today and yesterday, two whole Cairo days) and **"آخر 7 أيام"** (= today and the 7 days before it, 8 Cairo days). A range or quick pick alone also works. Every day is a Cairo day, converted to UTC for the query.
4. **Print-status filter** (D2-11): printed / not printed. **Changed (2026-12-25, D2-53):** "printed" finds entries whose photos are **all** printed; "not printed" also finds the partly printed ones.
5. **Today first** (D2-27): results show today only; an **"عرض الأقدم"** button loads older results. Sorted **newest to oldest** by default (D2-20). **Added 2026-12-16 (D2-45):** a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" orders by `entries.created_at`; kept while filtering and loading older results; returns to newest first when the screen is opened again. **Added 2026-12-16 (D2-47):** when a day, range or quick pick is chosen, only that period is shown and the "عرض الأقدم" button disappears; it returns when the date is cleared. Every result shows its **date** (D2-6).
6. **No results** (D2-29): a message only, no create-entry button.
7. **Result content** (D2-7, D2-8, D2-30): photo number(s), date, name, extra info 1, extra info 2, mobile, print status badge. Who entered the data is **not** shown.
8. **Copy** (D2-7, D2-31): one copy button each for name, extra info 1 and extra info 2; **no "copy all"**. Copying puts that field's text on the clipboard and changes **nothing** in the entry (no status change, no write). A short confirmation shows the field was copied.
9. **Print status from a result:** uses the same action, rules and service as T-025; ~~the control is offered only on entries with all their photo numbers (PRD 02 D2-42).~~ **Changed (2026-12-28, D2-42, T-025):** marking printed is offered only on entries with all their photo numbers; an entry still missing one offers only «رجوع لـ «لم تُطبع»», and only when it has a printed photo. **Added (2026-12-25, D2-53, DS-39):** a result with several photos opens T-025's photo dialog, and shows «طُبع 1 من 3» next to its badge when only some are printed.
10. **Layers:** Form Request (filters + permission) → controller → `EntrySearchService` (contract) → `EntryRepository` query; results returned as output DTOs.
11. **Live updates** (TDR-018): open results refresh when an entry in them changes (photo number added, status changed, edited).
12. Tests: Pest for contains matching across prefixes, each filter alone and combined, date-only search, range search, each quick pick ("آخر 24 ساعة" = today + yesterday, "آخر 7 أيام" = today + the 7 days before), "عرض الأقدم" hidden while a date is chosen, Cairo-day "today" boundaries, "show older", newest-first default and oldest-first when chosen, print-status filter, no-results response, "عميل" refused, copy causing no write; Vitest for the copy buttons and the search form; Playwright for: search "45" → result → copy name → paste matches → status unchanged. **Added (2026-12-28, moved from T-012):** Playwright for: an entry marked printed in the ready list and gone after a refresh → set back from search → it is in the ready list of its day again.

**Added (2026-12-17, T-021):** the route `/search` (name `search.index`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

**Added (2026-12-21, T-016):** each entry in the results gets the **"history" link** of PRD 03 D3-36 (~~«سجل التعديلات»~~ «السجل», changed 2026-12-25, decided with the user), shown only to users with "View edit history" (`activity_log.view`), opening `/activity?entry={id}` (route `activity.index` with the `entry` query; the filtered screen is built in T-016). Tested: shown with the permission, hidden without it.

## Decisions taken while planning

Open questions answered with the user on 2026-12-16 and recorded in the specs:

- **"آخر 7 أيام"** (open question 1): today and the 7 days before it (8 Cairo days). Recorded in PRD 02 D2-46.
- **"عرض الأقدم" with a date chosen** (open question 2): the button disappears; only the chosen period is shown. Recorded in PRD 02 D2-47.
- **Sort choice**: not saved per user; it returns to the default when the screen is opened again. Confirmed in PRD 02 D2-45.

## Open questions (answer before starting)

None. Answered on 2026-12-16 (see above).

## Acceptance criteria

- [ ] Photo number search matches "contains" and ignores prefixes — tested.
- [ ] Name, mobile, date (alone or combined) and print-status filters work — tested.
- [ ] A result with several photos is marked and set back through the photo dialog; a partly printed one is under "not printed" with the number printed (D2-53) — tested.
- [ ] A result still missing a photo number offers only setting back its printed photos, and no control when none is printed (D2-42) — tested.
- [ ] Today first, "عرض الأقدم" loads older, newest to oldest by default, each result dated — tested.
- [ ] Date range and the quick picks (today, yesterday, last 24 hours = today + yesterday, last 7 days = today + the 7 days before) work alone and combined; "عرض الأقدم" hidden while a date is chosen — tested.
- [ ] Sort dropdown switches newest / oldest first by entry time, kept while filtering — tested.
- [ ] One copy button per field, no "copy all", copying changes nothing — tested.
- [ ] An entry set back from search returns to the "ready for printing" list of its day (D2-32, D2-51) — tested.
- [ ] "No results" message only; "عميل" can't search — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-28** — Now depends on T-012, and tests that an entry set back from search returns to the ready list (step 12). Decided with the user while grooming T-012.
- **2026-12-28** — The print control on a result still missing a photo number (step 9). Decided with the user while grooming T-025. Specs: PRD 02 D2-42, D2-55.
- **2026-12-25** — Print status per photo in the results and the filter (steps 4, 9); the history link is «السجل». Decided with the user. Specs: PRD 02 D2-11, D2-53; PRD 03 D3-36.
- **2026-12-16** — Date filter extended to a range (from – to) and quick picks: today, yesterday, last 24 hours (= today + yesterday), last 7 days (step 3). Added the sort dropdown, newest first by default, by `entries.created_at` (step 5). Open questions 1 and 2 added. Specs: PRD 02 D2-20, D2-28, D2-45, D2-46; design-system.md DS-24.
- **2026-12-16** — Open questions answered: "آخر 7 أيام" = today and the 7 days before it (step 3); "عرض الأقدم" disappears while a date is chosen (step 5). Specs: PRD 02 D2-27, D2-46, D2-47.
