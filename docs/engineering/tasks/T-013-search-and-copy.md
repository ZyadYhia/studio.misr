# T-013 — Search and Copy

| | |
|---|---|
| Status | Done |
| Last groomed | 2026-12-29 |
| Type | Feature |
| Depends on | T-011, T-012, T-025 |
| Related | T-014 (editing from a result) |
| References | PRD 00 D7, D14; PRD 02 D2-5 – D2-8, D2-11, D2-17, D2-20, D2-21, D2-25, D2-27 – D2-31, D2-32, D2-42, D2-45 – D2-47, D2-53 – D2-55, D2-57; PRD 03 D3-36, D3-54, permission table ("Search and copy", "See customer mobile", "Mark printed / set back to not printed"); architecture.md §4 "Search & copy", §5 (time); design-system.md DS-24, DS-39 – DS-42; schema.md `entries`, `photo_numbers` (index on `number`); TDR-006, TDR-008, TDR-013, TDR-018 |
| Design | [Search & copy](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas, added 2026-12-17. **Every state:** [T-013 · البحث والنسخ](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T013) — screens by task (each state, dark, English, phone width). **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). The print control in a result is on the [T-025 board](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T025). **Changed 2026-12-29 (D2-57):** the «في انتظار رقم الصورة» choice, «عرض المزيد», empty date fields and the wrong-range line, the date without this year, the Arabic number forms, on all three canvases; Approved by the user on 2026-12-29. |

## WHAT — the problem

While editing in Photoshop, staff can't find a customer's caption by photo number and copy its fields; they still retype the text (PRD 00 §1, §2 step 3; PRD 02 D2-5 – D2-8).

## WHY — why it matters, and why now

Finding a caption in seconds by searching is PRD 00 D14's definition of success; it is the step that removes the retyping.

It comes now in the build order because T-014 depends on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

While editing in Photoshop, staff find a customer's caption in seconds by photo number (or name, mobile, date) and copy each field with one click, without changing anything.

### Scope

In:
- Search screen: photo number, name, mobile and date filters (single day, range, quick picks — added 2026-12-16); print-status filter; today first + "عرض الأقدم"; sort dropdown (added 2026-12-16).
- Result display with one copy button per field.
- Mark printed / not printed from a result (reusing T-025's action).
- The "history" link on a result (D3-36).
- The name search of the waiting list (T-011) finds a name whatever its hamzas (D2-57 c; added 2026-12-29).

Out:
- Editing an entry from a result (T-014), with the «تعديل» button and the «التعديل لصاحب الاستوديو» text the design shows on a result: T-014 adds them.

### Data changes

None. Reads `entries` and `photo_numbers` (index on `number`) (schema.md).

### Steps

1. **Access** (D2-30): permission "Search and copy" (staff, owner, super admin). The "عميل" account can't search.
2. **Photo number search** (D2-5, D2-17, D2-25): returns every entry with a photo number that **contains** what was typed, ignoring prefixes: "45" finds "45", "0045", "IMG_0045", "145", "450". **Added (2026-12-29, D2-57 b):** a number typed with its prefix and a pasted file name are found too (step 14). Digits alone are matched on `photo_numbers.number` (contains), per D2-25.
3. **Optional filters** (D2-5, D2-21, D2-28): name, customer mobile, and **date**. Name or mobile finds all matching entries, with or without a photo number. Date alone (nothing else typed) shows that day's entries (Cairo day). **Changed 2026-12-16 (D2-28, D2-46):** the date filter takes a single day or a **range (from – to)**, and has quick picks **"النهاردة"**, **"امبارح"**, **"آخر 24 ساعة"** (= today and yesterday, two whole Cairo days) and **"آخر 7 أيام"** (= today and the 7 days before it, 8 Cairo days). A range or quick pick alone also works. Every day is a Cairo day, converted to UTC for the query.
4. **Print-status filter** (D2-11): printed / not printed. **Changed (2026-12-25, D2-53):** "printed" finds entries whose photos are **all** printed; "not printed" also finds the partly printed ones. **Changed (2026-12-29, D2-57 a):** a third choice, "waiting for photo number", finds the entries still missing one; "not printed" leaves them out.
5. **Today first** (D2-27): results show today only; an **"عرض الأقدم"** button loads older results. Sorted **newest to oldest** by default (D2-20). **Added 2026-12-16 (D2-45):** a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" orders by `entries.created_at`; kept while filtering and loading older results; returns to newest first when the screen is opened again. **Added 2026-12-16 (D2-47):** when a day, range or quick pick is chosen, only that period is shown and the "عرض الأقدم" button disappears; it returns when the date is cleared. Every result shows its **date** (D2-6).
6. **No results** (D2-29): a message only, no create-entry button.
7. **Result content** (D2-7, D2-8, D2-30): photo number(s), date, name, extra info 1, extra info 2, mobile (with "See customer mobile", D2-57 j), print status badge; an entry still missing a photo number shows «في انتظار رقم الصورة (1 من 3)» instead of the badge, as the design shows. Who entered the data is **not** shown.
8. **Copy** (D2-7, D2-31): one copy button each for name, extra info 1 and extra info 2; **no "copy all"**. Copying puts that field's text on the clipboard and changes **nothing** in the entry (no status change, no write). A short confirmation shows the field was copied.
9. **Print status from a result:** uses the same action, rules and service as T-025; ~~the control is offered only on entries with all their photo numbers (PRD 02 D2-42).~~ **Changed (2026-12-28, D2-42, T-025):** marking printed is offered only on entries with all their photo numbers; an entry still missing one offers only «رجوع لـ «لم تُطبع»», and only when it has a printed photo. **Added (2026-12-25, D2-53, DS-39):** a result with several photos opens T-025's photo dialog, and shows «طُبع 1 من 3» next to its badge when only some are printed.
10. **Layers:** Form Request (filters + permission) → controller → `EntrySearchService` (contract) → `EntryRepository` query; results returned as output DTOs.
11. **Live updates** (TDR-018): open results refresh when an entry in them changes (photo number added, status changed, edited). **Added (2026-12-29):** the events are `entry.created`, `photo_number.added` and `print_status.changed`; T-014 adds the one for edits.
12. Tests: Pest for contains matching across prefixes, each filter alone and combined, date-only search, range search, each quick pick ("آخر 24 ساعة" = today + yesterday, "آخر 7 أيام" = today + the 7 days before), "عرض الأقدم" hidden while a date is chosen, Cairo-day "today" boundaries, "show older", newest-first default and oldest-first when chosen, print-status filter, no-results response, "عميل" refused, copy causing no write; Vitest for the copy buttons and the search form; Playwright for: search "45" → result → copy name → paste matches → status unchanged. **Added (2026-12-28, moved from T-012):** Playwright for: an entry marked printed in the ready list and gone after a refresh → set back from search → it is in the ready list of its day again.

**Added (2026-12-17, T-021):** the route `/search` (name `search.index`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

**Added (2026-12-21, T-016):** each entry in the results gets the **"history" link** of PRD 03 D3-36 (~~«سجل التعديلات»~~ «السجل», changed 2026-12-25, decided with the user), shown only to users with "View edit history" (`activity_log.view`), opening `/activity?entry={id}` (route `activity.index` with the `entry` query; the filtered screen is built in T-016). Tested: shown with the permission, hidden without it.

**Added (2026-12-29, grooming, PRD 02 D2-57):**

13. **Access:** a new `EntryPolicy` method for "Search and copy", checked in the Form Request; the placeholder's `can:` middleware goes. The page gets the mobile (box and filter) only with "See customer mobile", the print control only with "Mark printed / set back to not printed", and the history link only with "View edit history". A mobile sent without its permission is not searched.
14. **Matching** (TDR-006): digits only → `photo_numbers.number`; anything else → `photo_numbers.full_number`, after leaving out a file extension at the end. Names are compared in the query with أ إ آ ا, ة ه, ى ي made the same and vowel marks left out, on both sides. `EntryRepository::missingPhotoNumbers()` (waiting list) uses the same name comparison. `%`, `_` and `\` typed by the user are escaped, as there.
15. **50 at a time:** «عرض المزيد» adds the next 50, with or without a date. The order is `created_at`, then `id`. The live reload, the new-day reload and a print status change keep as many results as the screen shows. «عرض الأقدم» stays on while the search changes.
16. **Days:** the quick picks are kept in the page's address by name, not by date, so they and today's results move at midnight (`useNewDayReload`). Two empty date fields; one is enough. A wrong filter is left out with the line and texts of PRD 03 D3-54, the way `ListActivityRequest` does it; no day after today in the fields.
17. **Date text:** `dayText()` of the waiting list, shared with T-012, with the time.
18. **Copy:** `useClipboard` exists and no screen uses it yet. It remembers the copied text, so two fields with the same text would both show «تم النسخ»: the button that was pressed is what counts. A copy that fails: the error toast, and the field's text selected (D2-57 k).
19. **Print status from a result:** `PrintControl` and `PrintedPhotosDialog` as they are; the page's own reload after the save brings the latest status, so a result that no longer fits the filter leaves (D2-57 l).
20. Tests: Pest for the three status choices with an entry missing a number (none, some printed), a number with its prefix, in small letters and as a file name, names with and without hamzas here and in the waiting list, the next 50 and the count of all, older results kept while searching, one date field alone, a backwards range, a wrong filter, a role without "See customer mobile" (nothing sent, filter not applied), without "Mark printed" and without "View edit history"; Vitest for «عرض المزيد», the empty date fields, the wrong-range line, two fields with the same text and the failed copy; Playwright for the print control and photo dialog in a result, and their look (left to this task by T-025 step 26: WF-05 DC-12 – DC-14). `tests/Feature/Navigation/NavigationTest.php` opens this URL as a placeholder; it must still pass with the real page.

## Decisions taken while planning

Open questions answered with the user on 2026-12-16 and recorded in the specs:

- **"آخر 7 أيام"** (open question 1): today and the 7 days before it (8 Cairo days). Recorded in PRD 02 D2-46.
- **"عرض الأقدم" with a date chosen** (open question 2): the button disappears; only the chosen period is shown. Recorded in PRD 02 D2-47.
- **Sort choice**: not saved per user; it returns to the default when the screen is opened again. Confirmed in PRD 02 D2-45.

Decided with the user on 2026-12-29 while grooming; all recorded in PRD 02 D2-57:

- **Status filter:** "not printed" shows only entries with all their numbers; a separate choice finds the ones missing a number (a). Also D2-11, DS-42.
- **Photo number field:** with a prefix, and as a file name (b). Also TDR-006.
- **Names** whatever their hamzas, here and in the waiting list (c). Also D2-2, TDR-006.
- **50 results at a time**, and older results stay while searching (d, e).
- **Dates:** their text, empty fields with one enough, wrong dates as in the history, midnight (f – i). Also PRD 03 D3-54.
- **No mobile at all** without "See customer mobile" (j).
- **A copy that fails** shows an error and selects the text (k). Also DS-42.
- **A result that no longer fits the filter** leaves at once (l).

**Decided while building (2026-12-29, with the user):** opening «يوم أو فترة…» while a quick pick is chosen keeps that pick's results, and «مسح التاريخ», until a date is chosen; the design's prototype went back to today. Recorded in PRD 02 D2-57 g.

## Open questions (answer before starting)

None. Answered on 2026-12-16 and 2026-12-29 (see above); the design changes of 2026-12-29 are approved (see Design).

## Acceptance criteria

- [x] Photo number search matches "contains" and ignores prefixes — tested.
- [x] Name, mobile, date (alone or combined) and print-status filters work — tested.
- [x] A result with several photos is marked and set back through the photo dialog; a partly printed one is under "not printed" with the number printed (D2-53) — tested.
- [x] A result still missing a photo number offers only setting back its printed photos, and no control when none is printed (D2-42) — tested.
- [x] Today first, "عرض الأقدم" loads older, newest to oldest by default, each result dated — tested.
- [x] Date range and the quick picks (today, yesterday, last 24 hours = today + yesterday, last 7 days = today + the 7 days before) work alone and combined; "عرض الأقدم" hidden while a date is chosen — tested.
- [x] Sort dropdown switches newest / oldest first by entry time, kept while filtering — tested.
- [x] One copy button per field, no "copy all", copying changes nothing — tested.
- [x] An entry set back from search returns to the "ready for printing" list of its day (D2-32, D2-51) — tested.
- [x] "Not printed", "printed" and "waiting for photo number" each find only their entries, and every entry is under one of them (D2-57 a) — tested.
- [x] A number with its prefix and a pasted file name are found; a name is found whatever its hamzas, here and in the waiting list (D2-57 b, c) — tested.
- [x] 50 results at a time with «عرض المزيد», the count is of all results, and older results stay while searching (D2-57 d, e) — tested.
- [x] One date field is enough, a wrong filter is left out with its line, no future day, and today moves at midnight (D2-57 g – i) — tested.
- [x] Without "See customer mobile" no mobile is sent, shown or searched (D2-57 j) — tested.
- [x] A failed copy shows the error and selects the text (D2-57 k) — tested.
- [x] A result that no longer fits the filter leaves at once (D2-57 l) — tested.
- [x] The history link shows only with "View edit history" (D3-36) — tested.
- [x] "No results" message only; "عميل" can't search — tested.
- [x] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-29** — Groomed: steps 13 – 20 and eight acceptance criteria added; the status filter, the photo number search and the result content changed (steps 2, 4, 7). Specs: PRD 02 D2-57; PRD 03 D3-54; TDR-006; TDR-018; design-system.md DS-42.
- **2026-12-28** — Now depends on T-012, and tests that an entry set back from search returns to the ready list (step 12). Decided with the user while grooming T-012.
- **2026-12-28** — The print control on a result still missing a photo number (step 9). Decided with the user while grooming T-025. Specs: PRD 02 D2-42, D2-55.
- **2026-12-25** — Print status per photo in the results and the filter (steps 4, 9); the history link is «السجل». Decided with the user. Specs: PRD 02 D2-11, D2-53; PRD 03 D3-36.
- **2026-12-16** — Date filter extended to a range (from – to) and quick picks: today, yesterday, last 24 hours (= today + yesterday), last 7 days (step 3). Added the sort dropdown, newest first by default, by `entries.created_at` (step 5). Open questions 1 and 2 added. Specs: PRD 02 D2-20, D2-28, D2-45, D2-46; design-system.md DS-24.
- **2026-12-16** — Open questions answered: "آخر 7 أيام" = today and the 7 days before it (step 3); "عرض الأقدم" disappears while a date is chosen (step 5). Specs: PRD 02 D2-27, D2-46, D2-47.

## Grooming log

### 2026-12-29

- Baseline: planned on 2026-12-12, last changed by the grooming of T-025 and T-012 on 2026-12-28 (commits `bcb8de4`, `ab7f610`).
- Stale since baseline: the live events now have names; T-025 left its look and Playwright checks to the screens that use the control. No decision this task cites was removed.
- Conflicts found: the design hid entries missing a number from every status choice, found a number typed with its prefix, and always wrote the year; the specs said otherwise or nothing.
- Code checked: exists and fits: the `/search` route, `Screen::Search`, `Permission::SearchAndCopy` and `SeeCustomerMobile`, the `Entry::printed()` scope, `ShowsPrintStatus`, `PrintControl`, `PrintedPhotosDialog`, `useDelayedSearch`, `useLiveReload`, `useNewDayReload`, `SortOrder`, `ListActivityRequest` (pattern), `/activity?entry=`. Differs: `useClipboard` (step 18), the name search of `EntryRepository`. Missing, built here: the policy method, Form Request, controller, `EntrySearchService`, query, DTOs, page and translations.
- Impact on current code: `routes/web.php`; `EntryPolicy`; `EntryRepository` and its contract; `ServiceLayerServiceProvider`; the waiting list's search (`WaitingListTest`); `dayText()`; `useClipboard`; `NavigationTest`; `lang/{ar,en}`; generated TypeScript types. No migration.
- Decided with the user: see "Decided with the user on 2026-12-29" above.
- Still open: none. The user approved the design change on 2026-12-29.
- Result: groomed with nothing open; it can be built once T-012 is Done.
