# T-061 — Without the Mobile, the Edit Screen's Other Fields Fill the Row

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-014 |
| Related | T-010 (the shared fields), T-047, T-049 (other screens without "See customer mobile") |
| References | PRD 02 D2-59 i; PRD 03 permission table ("See customer mobile"); design-system.md DS-44; TDR-014 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. This state has no frame of its own: design-system.md DS-44 describes it ("no mobile field, the other fields fill the row"). |

## WHAT — the problem

On the edit screen, a user without "See customer mobile" rightly sees no mobile field, but its place stays empty: the two extra info fields are 259 px wide each in a row of 810 px. DS-44 says the other fields fill the row. Found in the browser QA of WF-06 on 2027-01-02 (`main` @ `5183da1`, finding b3), 3 of 3 times, at 1280 and 1440 px.

**To reproduce:** give an account a role with "Edit entry data (any time)" and without "See customer mobile", and open «تعديل» for any customer on a PC.

**Cause:** `resources/js/components/entries/caption-fields.tsx` lays the fields out with `repeat(auto-fit, minmax(240px, 1fr))`. Empty columns are removed only when nothing crosses them, and the name's `col-span-full` crosses all of them, so the third column stays. With two columns the fields measured 397 px each.

## WHY — why it matters, and why now

- The screen looks as if a field is missing. DS-44 was decided with the user (T-014).
- It is one of the findings that keep WF-06 from passing with no finding. T-014 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The layout of the name and the two extra info fields when the mobile isn't shown.

Out:
- The layout with the mobile, the tablet's single column, and who sees the mobile.

### Data changes

None.

### Steps

1. In `caption-fields.tsx`, take the name out of the grid of the other fields: the name on its own full-width line, then a grid of the remaining fields with the same `auto-fit` columns. Nothing then crosses the empty column. Keep the spaces between the fields as they are now, on the PC and on the tablet.
2. Keep the order of the fields, their labels, errors and `data-test` values.
3. **Tests** (TDR-014): Playwright, in `tests/e2e/edit.spec.ts`, because Vitest does no layout: at 1280 px, without the permission, the two fields together are as wide as the name, less the space between them; with it, the three fields share the row as before. At 390 px each field has its own row.
4. **Look at it in the browser**: the edit screen with and without the permission, the staff form and the tablet form, which use the same component.

## Decisions taken while planning

None.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Without "See customer mobile", the two extra info fields fill the row at 1280 px — tested.
- [ ] With it, and on the customer form (staff PC and tablet), the fields keep their places and sizes — tested.
- [ ] Definition of Done (tasks/README.md) met.
