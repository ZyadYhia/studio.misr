# T-049 — Hide the Mobile in the Activity History Without "See Customer Mobile"

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-013, T-014, T-016 |
| Related | T-017 (roles created later), T-047 (the same rule on the waiting list), T-048 (the same screen) |
| References | PRD 03 D3-23, D3-24, D3-37, D3-53, D3-61 and the permission table ("View edit history", "See customer mobile"); architecture.md §4 "Activity history", §5 (activity log), §6; design-system.md DS-26, DS-31, DS-48; schema.md `activity_log`; TDR-010; TDR-011; TDR-013; TDR-014 |
| Design | [Activity — no mobile](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-ActivityNoMobile) — screen designs canvas. **Every state:** [T-049 · سجل النشاط من غير الموبايل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T049) — screens by task (two fields changed, only the mobile changed, dark, English, phone width). **In the workflow:** [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow, in the section of T-016. The design comes first (design-system.md DS-26, DS-31). Made on 2026-12-31. Approved by the user on 2027-01-01. |

## WHAT — the problem

On «سجل النشاط», a user whose role has "View edit history" but not "See customer mobile" gets customers' full mobiles in the details of the rows «إدخال عميل» and «تعديل بيانات». They must see that a mobile was entered or changed, not the number (PRD 03 D3-61).

**How it was found:** in the code on 2026-12-31 (`main` @ `53fda77`), while planning T-047. Reproduced on 2027-01-01 by the Pest test of step 1, which failed before the fix: the role got the full mobile.

**Cause:** `EntryService` stores `mobile` in the values of these rows, as it must (TDR-011), and `ActivityHistoryService::changeList()` sends every stored field without checking `EntryPolicy::seeMobile`.

## WHY — why it matters, and why now

- The full number shows here, not only 4 digits. The super admin can create such a role at any time (PRD 03 D3-37). The built-in roles that see the history (studio owner and super admin) have both permissions, so nobody is affected until such a role exists.
- T-016 was built before T-013 made the first check of this permission, and D3-53 didn't say what happens without it. The user settled it on 2026-12-31.

## HOW — how we will solve it

### Scope

In: the values of the `mobile` field in the details of a history row, and the arrow between the old and new values there (added 2027-01-01).

Out:
- What is stored in the history: unchanged (TDR-011).
- The customer's name, extra info and photo numbers in a row: unchanged.
- The waiting list (T-047).

### Data changes

None.

### Steps

1. **Reproduce** with a Pest test that fails: a role with "View edit history" only opens `/activity` and gets a mobile.
2. **Permission:** `ListActivityRequest` asks `EntryPolicy::seeMobile` and passes the answer in `ActivityFilterData`.
3. **Service** (`ActivityHistoryService`): without the permission, the change of the field `mobile` is sent with no old and no new value and marked hidden (a new boolean on `ActivityChangeData`). The mark is needed because an empty value already means "none" («—», D3-53). Regenerate `resources/js/types/generated.d.ts`.
4. **Screen** (`activity-details.tsx`): a hidden change shows the field's name and «مخفي» / "Hidden" (DS-48), with the text in `lang/ar/activity.php` and `lang/en/activity.php` (TDR-013).
5. **Tests** (TDR-014):
   - Pest (`ActivityHistoryTest`): without the permission, no mobile is in the response for a created and an edited entry, and the change is marked hidden; the owner still gets both values.
   - Vitest: a hidden change, alone and next to another field.
   - Playwright (`activity.spec.ts`): the details of a row for a role without the permission.

## Decisions taken while planning

- The history follows "See customer mobile" too — decided with the user on 2026-12-31; recorded in PRD 03 D3-61.
- The field stays, as «مخفي» / "Hidden", so a row where only the mobile changed doesn't say that nothing changed — decided with the user on 2026-12-31; recorded in PRD 03 D3-61 and DS-48.
- **Decided while building (2027-01-01, with the user):** the arrow between the old and new values, which T-016 built as a full arrow, becomes the small arrow of the design (`ChevronRight`), in this task.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Without "See customer mobile", the server sends no mobile in any history row — tested.
- [x] Without it, a row where the mobile was entered or changed shows «رقم الموبايل: مخفي», also when only the mobile changed — tested.
- [x] With it, the old and new mobile show as before — tested.
- [x] The details match the T-049 board, in Arabic, English, dark and at phone width.
- [x] Definition of Done (tasks/README.md) met.
