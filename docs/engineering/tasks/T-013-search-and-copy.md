# T-013 — Search and Copy

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-011, T-025 |
| Related | T-012 (ready list), T-014 (editing from a result) |
| References | PRD 00 D7, D14; PRD 02 D2-5 – D2-8, D2-11, D2-17, D2-20, D2-21, D2-25, D2-27 – D2-31; PRD 03 permission table ("Search and copy", "See customer mobile"); architecture.md §4 "Search & copy", §5 (time); schema.md `entries`, `photo_numbers` (index on `number`); TDR-013, TDR-018 |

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
- Search screen: photo number, name, mobile and date filters; print-status filter; today first + "عرض الأقدم".
- Result display with one copy button per field.
- Mark printed / not printed from a result (reusing T-025's action).

Out:
- Editing an entry from a result (T-014).

### Data changes

None. Reads `entries` and `photo_numbers` (index on `number`) (schema.md).

### Steps

1. **Access** (D2-30): permission "Search and copy" (staff, owner, super admin). The "عميل" account can't search.
2. **Photo number search** (D2-5, D2-17, D2-25): returns every entry with a photo number that **contains** what was typed, ignoring prefixes: "45" finds "45", "0045", "IMG_0045", "145", "450". Matched on `photo_numbers.number` (contains), per D2-25.
3. **Optional filters** (D2-5, D2-21, D2-28): name, customer mobile, and **date**. Name or mobile finds all matching entries, with or without a photo number. Date alone (nothing else typed) shows that day's entries (Cairo day).
4. **Print-status filter** (D2-11): printed / not printed.
5. **Today first** (D2-27): results show today only; an **"عرض الأقدم"** button loads older results. Sorted **newest to oldest** (D2-20). Every result shows its **date** (D2-6).
6. **No results** (D2-29): a message only, no create-entry button.
7. **Result content** (D2-7, D2-8, D2-30): photo number(s), date, name, extra info 1, extra info 2, mobile, print status badge. Who entered the data is **not** shown.
8. **Copy** (D2-7, D2-31): one copy button each for name, extra info 1 and extra info 2; **no "copy all"**. Copying puts that field's text on the clipboard and changes **nothing** in the entry (no status change, no write). A short confirmation shows the field was copied.
9. **Print status from a result:** uses the same action, rules and service as T-025; the control is offered only on entries with all their photo numbers (PRD 02 D2-42).
10. **Layers:** Form Request (filters + permission) → controller → `EntrySearchService` (contract) → `EntryRepository` query; results returned as output DTOs.
11. **Live updates** (TDR-018): open results refresh when an entry in them changes (photo number added, status changed, edited).
12. Tests: Pest for contains matching across prefixes, each filter alone and combined, date-only search, Cairo-day "today" boundaries, "show older", newest-first order, print-status filter, no-results response, "عميل" refused, copy causing no write; Vitest for the copy buttons and the search form; Playwright for: search "45" → result → copy name → paste matches → status unchanged.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Photo number search matches "contains" and ignores prefixes — tested.
- [ ] Name, mobile, date (alone or combined) and print-status filters work — tested.
- [ ] Today first, "عرض الأقدم" loads older, newest to oldest, each result dated — tested.
- [ ] One copy button per field, no "copy all", copying changes nothing — tested.
- [ ] "No results" message only; "عميل" can't search — tested.
- [ ] Definition of Done (tasks/README.md) met.
