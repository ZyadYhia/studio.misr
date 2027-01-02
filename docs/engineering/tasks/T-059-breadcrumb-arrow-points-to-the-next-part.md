# T-059 — The Arrow in the Header Points to the Next Part in Arabic

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-014, T-032 |
| Related | T-045 (the page name beside it), T-049 (an arrow already turned in Arabic), T-058 (the menu of the same screen) |
| References | design-system.md DS-26, DS-29, DS-31; TDR-004; TDR-014 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. In Arabic the app changes to match them (design-system.md DS-26, DS-31). The English frame draws the arrow pointing left, a slip: the built one is right (DS-29). |

## WHAT — the problem

In Arabic, the arrow between «البحث» and «تعديل بيانات عميل» in the page's header points right, back to «البحث». The design draws it pointing left, to the next part. In English it already points the right way. Found in the browser QA of WF-06 on 2027-01-02 (`main` @ `5183da1`, finding b1), on every Arabic state of the edit screen, the phone too. The edit screen is the only one whose header has two parts.

**To reproduce:** open «تعديل» for any customer in Arabic and look at the top of the page.

**Cause:** `BreadcrumbSeparator` in `resources/js/components/ui/breadcrumb.tsx` shows `ChevronRight` in both directions.

## WHY — why it matters, and why now

- The arrow points against the reading direction; the app's other arrows (`pages/activity/index.tsx`, `activity-details.tsx`) already turn in Arabic. Built screens follow their designs (DS-26).
- It is one of the findings that keep WF-06 from passing with no finding. T-014 and T-032 are Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The arrow of the shared breadcrumb.

Out:
- Its size and colour, and the two texts: they already match.
- The marked item of the menu (T-058).

### Data changes

None.

### Steps

1. In `resources/js/components/ui/breadcrumb.tsx`, give the default `ChevronRight` the class `rtl:rotate-180`, as the other arrows have.
2. **Tests** (TDR-014): Playwright, in `tests/e2e/edit.spec.ts`, because Vitest does no layout: the arrow is turned in Arabic and not in English.
3. **Look at it in the browser** beside the T-014 board, in Arabic (PC and phone) and English.

## Decisions taken while planning

None.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] In Arabic the arrow points left, to the page's name; in English it points right — tested.
- [ ] Definition of Done (tasks/README.md) met.
