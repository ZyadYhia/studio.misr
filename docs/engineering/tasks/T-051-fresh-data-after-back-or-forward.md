# T-051 — Live Screens Show Fresh Data After Back or Forward

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-007, T-050 |
| Related | T-011, T-012, T-013, T-014, T-016 (the screens where old data was seen), T-008, T-009, T-010, T-015, T-017 (the other live screens), T-026 (the failed-backup notice uses the same hook) |
| References | PRD 02 D2-12, D2-13, D2-15, D2-59 e; PRD 03 D3-19, D3-42, D3-45; TDR-018 (fresh data after Back or Forward; one live reload at a time; live-update marker; a live reload only reads the session); TDR-014; architecture.md §7 |
| Design | — (no screen: nothing new is shown; the edit screen's «البيانات اتغيّرت» warning exists already, T-014) |

## WHAT — the problem

After the browser's Back or Forward button, a live screen shows the copy of the page saved in the browser history and never asks the server for newer data. What changed while the user was on another page is missing until the next live update or a refresh.

**What should happen:** every screen that shows data someone else can change stays current (TDR-018): a new entry is on the waiting list (PRD 02 D2-12) until it has all its numbers (D2-13, D2-15).

**To reproduce** (2027-01-01, local site with T-050's code):

1. Staff open «في انتظار رقم الصورة», then go to another page from the side menu.
2. In a second browser, save a new customer, and add the last photo number of a customer who was waiting.
3. Staff press the browser's Back button. The new customer is missing and the one who got their number is still listed.

| Screen | After Back, compared with a refresh |
|---|---|
| Waiting list (3 tabs Back, 1 tab Forward) | Wrong in all 4: the new customer is missing, the one with all their numbers is still listed |
| «جاهز للطباعة» | The customer who became ready is missing |
| Search, edit | The new photo number is missing |
| Activity history | The new rows are missing |
| Printing report, accounts, roles, prefixes | No request was sent; the test didn't show wrong data there, because its changes weren't compared on them |

No tab sent a request in the 5 seconds after Back or Forward. The next live update corrected the waiting list (checked in one tab); a refresh corrected the others. The customer form was not tested.

**Cause:** on Back and Forward, Inertia puts the page saved in the browser history on screen without a request (`handlePopstateEvent` in `@inertiajs/core`). The `navigate` listener in `resources/js/hooks/live-reloads.ts` then sends only what was already waiting, and the hooks of the page that was left have been forgotten.

## WHY — why it matters, and why now

- Staff find the customer to work on from the waiting list (PRD 02 D2-12). A missing customer looks as if they never saved, and one who is still listed looks as if their number wasn't saved.
- T-050 fixed the same symptom for late live answers and for the side menu, which showed copies up to 30 seconds old. Back and Forward were outside its scope.
- The review of T-050 noticed it, it was confirmed on 2027-01-01, and the user asked to plan the fix.

## HOW — how we will solve it

### Scope

In: what every screen that uses `useLiveReload` or `useNewDayReload` does after the browser's Back or Forward button.

Out: a page opened from the menu or a link, which already asks the server; the events and channels; the server; any new look or text.

### Data changes

None.

### Steps

1. **Ask for the data again in the shared module** (`resources/js/hooks/live-reloads.ts`, TDR-018). It knows the props of every live hook on screen, not only of those waiting for a reload. When Inertia's `navigate` event has the type `history`, it asks the server **once** for all of them together, after the hooks of the page shown are on screen. Nothing is sent when the page has no live hook.
2. **It is the user's own request, not a live reload:**
   a. It doesn't carry `X-Live-Update`, so it starts the 30 minutes again (PRD 03 D3-45) and uses the session like any page the user opens.
   b. It is a normal (sync) Inertia visit, so the user's next normal request cancels it instead of running next to it. `router.reload` always sends an async request, so this one uses `router.visit` on the current address with `only`, `preserveState`, `preserveScroll` and `replace: true`. With `replace`, it adds no step to the browser history, and Forward still works after Back.
   c. T-050's rules for own requests apply unchanged: a live reload under way when it finishes is dropped and asked for again, and so is one that finished while it was under way.
3. **What the user sees:** the old copy shows at once and is corrected when the answer arrives. The request shows no progress bar (`showProgress: false`) and no loading state, and it keeps the page's state and scroll position.
4. **Edit screen:** ~~nothing to build.~~ **Changed (2027-01-02):** the time line takes the time left from the latest answer (see "Decided while building"). When the answer brings a newer `version` of the entry, the screen shows «البيانات اتغيّرت» and the latest data as it does now (`edit/index.tsx`, PRD 02 D2-59 e).
5. **If the request fails**, nothing new is built for it: the old copy stays, and the next live update or refresh corrects it, as before this task.
6. **Tests** (TDR-014):
   - Vitest for the shared module: Back or Forward sends one request with the props of every hook on screen, each prop once, without `X-Live-Update` and not async; a page with no live hook sends none; a normal visit and the first page load send none; the request replaces the history step instead of adding one; a live reload under way when its answer arrives is dropped and asked for again.
   - Vitest on the edit screen: a newer version that arrives this way shows the warning.
   - Playwright in `tests/e2e/waiting.spec.ts`: staff leave the list through the menu, a second browser saves a customer and gives another their last number, staff press Back: the new customer shows and the other is gone, without another live update. The same with Forward.

## Decisions taken while planning

- **Every live screen asks for its data again after Back or Forward**, not only the five where old data was seen — decided with the user on 2027-01-01; recorded in TDR-018 and architecture.md §7.
- **The request counts as use for the 30-minute rule**, because pressing Back is the user's own action — decided with the user on 2027-01-01; recorded in PRD 03 D3-45 and TDR-018.
- **The old copy shows at once and is corrected when the answer arrives**, without a loading state — decided with the user on 2027-01-01; recorded in TDR-018.
- **The edit screen shows «البيانات اتغيّرت» when the entry changed meanwhile**, also when the user changed it themselves from another screen — decided with the user on 2027-01-01; recorded in PRD 02 D2-59 e.
- **Only WF-03 lists this task**; the other screens are covered by the tests of the shared module — decided with the user on 2027-01-01, as for T-050.
- **Decided while building (2027-01-02, with the user, from the review):** the edit screen's time left comes from the latest answer, also when the entry has no newer version. Before, a user who came back after the 10 minutes still saw «فاضل 6 دقايق». When the time is over it says «الوقت خلص» and the fields stay open (PRD 02 D2-59 c, j).
- **Decided while building (2027-01-02, with the user, from the review):** the refresh isn't sent while a request of the user's is already under way, so it never cancels one; recorded in TDR-018.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] After Back, the waiting list shows a customer saved meanwhile and no longer shows one who got all their numbers, without another live update — tested (Playwright).
- [x] The same after Forward — tested (Playwright).
- [x] Back or Forward sends one request with the props of every live hook on screen, and none on a page without one — tested (Vitest).
- [x] The request doesn't carry `X-Live-Update`, and the user's next request cancels it — tested (Vitest).
- [x] A live reload under way when its answer arrives is dropped and asked for again — tested (Vitest).
- [x] On the edit screen, an entry changed meanwhile shows «البيانات اتغيّرت» and the latest data — tested (Vitest).
- [x] On the edit screen, the time left is the one in the latest answer, also without a newer version — tested (Vitest).
- [x] Definition of Done (tasks/README.md) met.
