# T-055 — Searching by Name or Mobile Finds All Days

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-013 |
| Related | T-013 (built the search), T-014 («رجوع» to the same search), T-051 (Back and Forward) |
| References | PRD 02 D2-21, D2-27, D2-45, D2-47, D2-57 d, e, i, j; design-system.md DS-26, DS-31, DS-42; architecture.md §4 "Search & copy", §6; schema.md `entries`; TDR-014 |
| Design | [Search](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas. **Every state:** [T-055 · البحث بالاسم أو الموبايل في كل الأيام](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T055) — screens by task (each state, dark, English, phone width). **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). Made on 2027-01-02. Approved by the user on 2027-01-02. |

## WHAT — the problem

In search, a name or a mobile typed without a date finds today's entries only. A customer of an earlier day isn't found: the screen says «نتائج النهاردة», «0 نتيجة» and «لا توجد نتائج», until the staff member also presses «عرض الأقدم». PRD 02 D2-21 says a name or a mobile finds **all** matching entries. Found in the browser QA of WF-05 on 2027-01-02 (`main` @ `a3938ef`, finding B1, Major), 3 of 3 times.

**To reproduce:** with an entry from 10 days ago that has the mobile 01012344899, log in as staff, open «البحث» and type the mobile only.

**Cause:** `EntrySearchService::range()` (`app/Services/EntrySearchService.php`) limits every search without a date and without «عرض الأقدم» to today, whatever was typed.

## WHY — why it matters, and why now

- A customer who comes back gives a name or a mobile, not a photo number. Staff who see «لا توجد نتائج» can believe the data was never entered.
- The documents didn't agree: D2-21 says "all", D2-27 says today first. T-013 was built to D2-27. The user decided on 2027-01-02: all days.
- It is the one Major finding, and the reason WF-05 failed. T-013 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The days searched when a name or a mobile is typed, alone or with a photo number or a print status.
- The title of the results and «عرض الأقدم» in that case.

Out:
- A search by photo number or print status without a name or mobile: today first, as now (D2-27).
- The search of the "waiting for photo number" list.

### Data changes

None. Reads `entries` (schema.md).

### Steps

1. In `EntrySearchService::range()`, a name or a mobile has no day limit, as «عرض الأقدم». The quick picks and dates stay before it, so a chosen date still narrows the search (D2-47). `SearchEntriesRequest` already empties the mobile of a user without "See customer mobile", so it widens nothing for them (D2-57 j).
2. In `resources/js/pages/search/index.tsx`, with a name or a mobile in `filters` and no date: the title is «كل النتائج» (`search.results.all`, exists in both languages) and «عرض الأقدم» is hidden. «عرض المزيد» stays (D2-57 d). Nothing is added to the address: when both fields are cleared, today's results come back by themselves, or all days if «عرض الأقدم» was pressed (D2-57 e).
3. **Tests** (TDR-014):
   - Pest (`tests/Feature/Entries/SearchTest.php`): a name, and a mobile, find entries of today and of earlier days and years; the same with a photo number and with a print status; a quick pick, a day and a range still narrow them; a photo number or a status alone stays on today; an ignored mobile (no permission) stays on today; a wrong range with a name searches all days; more than 50 results with the count of all.
   - Vitest (`resources/js/pages/search/__tests__/index.test.tsx`): the title and the hidden button with a name, with a mobile, with a date too, and after clearing.
   - Playwright (`tests/e2e/search.spec.ts`): type a name, see «كل النتائج» without «عرض الأقدم», clear it, and see «نتائج النهاردة» with the button.
4. **Look at it in the browser** beside every frame of the T-055 board.

## Decisions taken while planning

- A name or a mobile alone searches all days — decided with the user on 2027-01-02; recorded in PRD 02 D2-21, D2-27.
- It holds with a photo number or a print status too; only a date narrows it — decided with the user on 2027-01-02; recorded in PRD 02 D2-21.
- The title becomes «كل النتائج», «عرض الأقدم» is hidden, and both go back when the fields are cleared — decided with the user on 2027-01-02; recorded in PRD 02 D2-27, design-system.md DS-42.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] A name or a mobile typed without a date finds matching entries of every day — tested.
- [x] The same holds with a photo number or a print status; a chosen day, range or quick pick narrows the search to it — tested.
- [x] The title is «كل النتائج» and «عرض الأقدم» is hidden; clearing the name and the mobile brings back today's results and the button — tested.
- [x] A photo number or a print status without a name or mobile still shows today first — tested.
- [x] Every state matches the T-055 board.
- [x] Definition of Done (tasks/README.md) met.
