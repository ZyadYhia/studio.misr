# T-047 — Hide the Mobile on the Waiting List Without "See Customer Mobile"

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-011, T-013, T-014 |
| Related | T-017 (roles created later), T-049 (the same rule in the activity history) |
| References | PRD 02 D2-2, D2-12, D2-54 g, D2-57 j; PRD 03 D3-37 and the permission table ("See customer mobile"); architecture.md §4 "Waiting for photo number", §5, §6; design-system.md DS-26, DS-31, DS-40, DS-42, DS-48; schema.md `entries.mobile`; TDR-010; TDR-013; TDR-014 |
| Design | [Waiting — no mobile](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-WaitingNoMobile) — screen designs canvas. **Every state:** [T-047 · من غير الموبايل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T047) — screens by task (list, add dialog, no results, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow, in the section of T-011. The design comes first (design-system.md DS-26, DS-31). Made on 2026-12-31. Approved by the user on 2027-01-01. |

## WHAT — the problem

On «في انتظار رقم الصورة», a user whose role has "Add photo number" but not "See customer mobile" sees the last 4 digits of every customer's mobile, and finds customers by typing part of a mobile. Both must be hidden (PRD 02 D2-54 g).

**To reproduce** (QA of WF-03 on 2026-12-31, `main` @ `53fda77`, finding B1, seen 2 of 2 times):
1. As super admin, create a role with "Enter customer data" and "Add photo number" only, and give it to an account.
2. Log in with that account and open `/entries/waiting`: «•••• 3306» shows on a row.
3. Search `3306`: the customer is found.

**Cause:** nothing on this screen checks `EntryPolicy::seeMobile`. `PhotoNumberService::row()` always fills `mobileEnding`, and `EntryRepository::missingPhotoNumbers()` always searches `mobile` too.

## WHY — why it matters, and why now

- A role shows a mobile it isn't allowed to see. The super admin can create such a role at any time (PRD 03 D3-37). The built-in roles that open this screen all have the permission, so nobody is affected until such a role exists.
- T-011 built the list from D2-2 and D2-12, which didn't say what happens without the permission. T-013 (search) and T-014 (the edit screen) settled it for their own screens only. The user settled it for this list on 2026-12-31, during the QA of WF-03.

## HOW — how we will solve it

### Scope

In: the waiting list, its add dialog, its search, and the entry sent back when someone else added numbers (D2-54 e).

Out:
- The activity history (T-049).
- Search and the edit screen: they already follow the permission (D2-57 j, D2-59 i).
- What a user with the permission sees: nothing changes.

### Data changes

None. `entries.mobile` is read as before.

### Steps

1. **Digits** (`app/Services/PhotoNumberService.php`): `row()` fills `mobileEnding` only when the viewer's `EntryEditorData::$seesMobile` is true. The viewer already reaches both `waitingEntries()` and `entry()`, so the entry sent back after a refused save is covered too.
2. **Search** (`EntryRepositoryContract`, `EntryRepository::missingPhotoNumbers()`): a new parameter says whether the mobile is searched. The service passes `$filters->viewer->seesMobile`. Without it only the name is searched, with the letters of D2-57 c.
3. **Page** (`WaitingEntryController::index`): send `canSeeMobile`, as `SearchController` does, so the page can tell "not allowed" from "no mobile entered" («—»).
4. **Screen** (`resources/js/pages/entries/waiting/`): without `canSeeMobile`, no mobile column in `waiting-table.tsx`, no digits in `add-numbers-dialog.tsx`, and the name-only texts in `filters.tsx` and in the card for no results.
5. **Texts** (TDR-013): the three name-only texts of D2-54 g in `lang/ar/waiting.php` and `lang/en/waiting.php`.
6. **Tests** (TDR-014):
   - Pest (`WaitingListTest`): with a role without the permission, no digits are sent, a search by mobile finds nobody, a search by name still works, and the entry sent back after a refused save has no digits; staff still get and search them.
   - Vitest: the table, dialog, search texts and no-results card, with and without the permission.
   - Playwright (`waiting.spec.ts`): a role without the permission opens the list, in Arabic and at phone width.

## Decisions taken while planning

- No mobile at all without the permission, as in search — decided with the user on 2026-12-31; recorded in PRD 02 D2-54 g.
- The search texts speak of the name only — decided with the user on 2026-12-31; recorded in PRD 02 D2-54 g.
- The state is drawn in the three canvases and described in design-system.md — decided with the user on 2026-12-31; recorded in DS-48.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Without "See customer mobile", the server sends no digits, in the list and in the entry sent back after a refused save — tested.
- [ ] Without it, a search by mobile finds nobody and a search by name works — tested.
- [ ] Without it, the list, the add dialog and the search texts match the T-047 board, in Arabic, English, dark and at phone width — tested.
- [ ] With it, nothing changes: the digits show, «—» shows for a customer with no mobile, and the search finds by mobile — tested.
- [ ] Definition of Done (tasks/README.md) met.
