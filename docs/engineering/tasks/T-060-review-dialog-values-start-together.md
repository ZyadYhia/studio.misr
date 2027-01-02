# T-060 — Every Value in the Review Dialog Starts Beside Its Label

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-010, T-014 |
| Related | T-038, T-039 (other looks of the same dialog) |
| References | PRD 01 D1-5, D1-15, D1-33, D1-34; design-system.md DS-23, DS-26, DS-31; TDR-004; TDR-014 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry), [Tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) — screen designs canvas. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014), frame «راجع البيانات», and [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search), [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

In «راجع البيانات قبل الحفظ», an extra info of digits only, such as «2026/2027», sits at the far left of its line, away from its label and under the mobile. The design starts it beside its label, like the other values. Found in the browser QA of WF-06 on 2027-01-02 (`main` @ `5183da1`, finding b2), 2 of 2 times. The customer form (tablet and staff PC) shows the same dialog.

**To reproduce:** in Arabic, type «2026/2027» in «معلومة إضافية 2» and press «حفظ».

**Cause:** `resources/js/components/entries/confirm-entry-dialog.tsx` gives the name and both extra info values `dir="auto"`. A value with no letters is then read from left to right, and one that starts with an English letter («KG2») too. The designs give these three values the direction right to left, and the mobile left to right.

## WHY — why it matters, and why now

- The dialog is where the customer and staff check what they typed (PRD 01 D1-33); a school year, a common value, looks misplaced. Built screens follow their designs (DS-26).
- It is one of the findings that keep WF-06 from passing with no finding. T-010 and T-014 are Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The direction of the name and the two extra info values in the review dialog, for the customer form and the edit screen.

Out:
- The mobile: it stays left to right, as drawn.
- The form's fields: they are already right to left.

### Data changes

None.

### Steps

1. In `confirm-entry-dialog.tsx`, give `name`, `extra_1` and `extra_2` the direction `rtl` in place of `auto`, in both languages, as the designs do, and remove `auto` from the type.
2. **Tests** (TDR-014): Vitest, in `resources/js/components/entries/__tests__/confirm-entry-dialog.test.tsx`: «2026/2027» and «KG2» are `rtl`, the mobile is `ltr`. Playwright, in `tests/e2e/edit.spec.ts`: in Arabic, «2026/2027» starts at the same edge as the name.
3. **Look at it in the browser** beside the boards: the edit screen, the tablet and the staff form, in Arabic and English.

## Decisions taken while planning

None: the designs already settle it. Recorded in design-system.md DS-23.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] In the review dialog, the name and both extra info values start at the same edge, also «2026/2027» and «KG2», on the edit screen and the customer form — tested.
- [ ] The mobile stays left to right — tested.
- [ ] Definition of Done (tasks/README.md) met.
