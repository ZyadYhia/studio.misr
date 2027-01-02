# T-058 — «البحث» Is Marked in the Menu on the Edit Screen

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-014, T-021, T-032 |
| Related | T-014 (built the edit screen and its breadcrumb), T-032, T-033 (built the look of the active item), T-059 (the arrow in the same header) |
| References | PRD 02 D2-59 a; design-system.md DS-25, DS-26, DS-29, DS-31, DS-44; TDR-014 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

On «تعديل بيانات عميل» no item of the sidebar is marked. The design marks «البحث» on every PC frame of the edit screen, with the active look of DS-29: accent background, semi-bold text, red icon and the brand marker. Found in the browser QA of WF-06 on 2027-01-02 (`main` @ `5183da1`, finding B1, Major), 6 of 6 times, as staff and as owner.

**To reproduce:** log in on a PC, find a customer saved less than 10 minutes ago in «البحث» and press «تعديل». Look at the sidebar.

**Cause:** `resources/js/components/nav-main.tsx` marks an item only when its address is the page's address (`isCurrentUrl(item.href)`). The edit screen's address is `/entries/{id}/edit`, which is no item's address.

## WHY — why it matters, and why now

- The menu doesn't say where the user is, while the breadcrumb of the same page says «البحث». Built screens follow their designs (DS-26).
- It is the finding that made WF-06 fail: 13 of its 16 design states differ because of it. T-014 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The active item of the sidebar on the edit screen, on the PC (open and collapsed) and in the phone's menu sheet, which shows the same items.

Out:
- The look of an active item: it is right (DS-29).
- The breadcrumb's arrow (T-059).

### Data changes

None.

### Steps

1. In `resources/js/lib/navigation.ts`, keep the rule in one place: the page `entries/edit/index` belongs to the `search.index` item. In `nav-main.tsx`, an item is active when its address is the current one, as now, or when the current page (`usePage().component`) belongs to it.
2. It doesn't depend on where the screen was opened from (`backUrl`). A user without "Search" has no such item, so nothing is marked, as the breadcrumb already does.
3. Keep `isCurrentUrl` as it is: other code uses it for an exact address.
4. **Tests** (TDR-014): Vitest, in `resources/js/components/__tests__/nav-main.test.tsx`: on the edit page «البحث» is the only active item; without the search screen no item is; on the waiting list its own item still is. Playwright, in `tests/e2e/edit.spec.ts`: «البحث» is marked when the screen is opened from search and from the waiting list.
5. **Look at it in the browser** beside the T-014 board: light, dark, English, collapsed, and the phone's menu.

## Decisions taken while planning

- «البحث» is marked always, also when the screen was opened from the "waiting for photo number" list — decided with the user on 2027-01-02; recorded in design-system.md DS-29.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] On the edit screen «البحث» is the only marked item, with the active look of DS-29, in light, dark and English — tested.
- [ ] The same when it was opened from the "waiting for photo number" list — tested.
- [ ] A user without the search screen sees no marked item and no error — tested.
- [ ] Definition of Done (tasks/README.md) met.
