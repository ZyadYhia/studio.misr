# T-048 — A History Row With the Same Photo Number Twice

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-016 |
| Related | T-011 (its dialog lists numbers the same way), T-049 (the same screen) |
| References | PRD 02 D2-3, D2-50; PRD 03 D3-53; architecture.md §6; TDR-014; TDR-018 |
| Design | — (no screen: nothing visible changes) |

## WHAT — the problem

An entry can have the same photo number twice: the system warns and still saves (PRD 02 D2-3, D2-50). Its rows on «سجل النشاط» then log a React error in the browser console: "Encountered two children with the same key".

**To reproduce** (QA of WF-03 on 2026-12-31, `main` @ `53fda77`, finding b2, seen 3 of 3 times), with the development server running, because the built files don't print the message:
1. On «في انتظار رقم الصورة», save `IMG_1701` in both fields of an entry with 2 photos.
2. As owner, open `/activity` and look at the console.

Both numbers showed correctly in the QA run, also after a live update.

**Cause:** `resources/js/pages/activity/activity-table.tsx:132` uses the photo number as the React key.

## WHY — why it matters, and why now

- React needs a different key for each item to update a list correctly, and rows on this screen update live (TDR-018).
- The message hides real errors in the console while developing and testing.
- It was found on 2026-12-31 by the QA of WF-03, and the user asked to plan the fix.

## HOW — how we will solve it

### Scope

In: the key of the photo numbers in a history row.

Out: any other list. Every other list of photo numbers on the entry, search and history screens was checked while planning, and uses an ID or the position.

### Data changes

None.

### Steps

1. In `activity-table.tsx`, use the number's position as the key, as `add-numbers-dialog.tsx` does for the same kind of list. The numbers come in the order they were added, and none is ever removed (PRD 02 D2-43).
2. **Test** (TDR-014): Vitest in `resources/js/pages/activity/__tests__/index.test.tsx`: a row with the same number twice shows both and logs no console error.

## Decisions taken while planning

None.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] A history row of an entry with the same photo number twice shows both and logs no console error — tested.
- [ ] The look of the row is unchanged.
- [ ] Definition of Done (tasks/README.md) met.
