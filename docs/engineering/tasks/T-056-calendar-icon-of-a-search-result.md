# T-056 — The Calendar Icon of a Search Result Matches the Design

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-013 |
| Related | T-013 (built the result card), T-045, T-046 (other small looks made to match the designs) |
| References | design-system.md DS-12, DS-26, DS-31, DS-42; PRD 02 D2-6; TDR-014 |
| Design | [Search](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas. **Every state:** [T-013 · البحث والنسخ](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T013) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

In search, the icon beside a result's date is a calendar with dots. The design draws an empty one. Found in the browser QA of WF-05 on 2027-01-02 (`main` @ `a3938ef`, finding b1), on every result, in both languages and themes.

| | Built | Designed |
|---|---|---|
| Icon | lucide `CalendarDays` | lucide `Calendar` |

**To reproduce:** log in as staff and open «البحث» with any result shown.

**Cause:** `resources/js/pages/search/result-card.tsx` uses `CalendarDays`. No other screen uses either icon.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). The difference is small: nothing is hard to read and no rule is affected.
- It is on every result, so 14 of WF-05's 15 design states differ because of it, and the workflow can't pass with no finding. T-013 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The icon beside the date of a search result.

Out:
- Its size (16 px), its colour and the date's text: they already match.

### Data changes

None.

### Steps

1. In `resources/js/pages/search/result-card.tsx`, use `Calendar` from `lucide-react` in place of `CalendarDays`, with the same class.
2. **Tests** (TDR-014): Vitest, in `resources/js/pages/search/__tests__/index.test.tsx`: the date of a result has the `lucide-calendar` icon and not `lucide-calendar-days`.
3. **Look at it in the browser** beside the T-013 board, in light and dark.

## Decisions taken while planning

None.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] The icon beside a result's date is the empty calendar of the design — tested.
- [ ] Definition of Done (tasks/README.md) met.
