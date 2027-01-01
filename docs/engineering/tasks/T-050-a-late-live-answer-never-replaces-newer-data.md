# T-050 — A Late Live Answer Never Replaces Newer Data

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-007, T-011 |
| Related | T-009 (made live reloads async), T-016 (the history's 1 second delay), T-012, T-013, T-014, T-015 (screens that use the same hook) |
| References | PRD 02 D2-12, D2-13, D2-15, D2-59 e; PRD 03 D3-42; TDR-018 (one live reload at a time; a live reload never cancels the user's own request; live-update marker); TDR-014; architecture.md §7 |
| Design | — (no screen: nothing new is shown, the lists only stay right) |

## WHAT — the problem

When the server's answer to a live reload arrives late, the page puts it on screen even if it already shows newer data. On «في انتظار رقم الصورة» this does two things:

1. **A customer who just arrived disappears.** Two entries are saved close together. The second one shows, then the late answer to the first update takes it away, and the count drops too.
2. **A customer who just got their number comes back.** Staff add the last number and the row leaves, then a late answer from before the save brings it back as if it still waited.

The saved data is right in both cases. The screen stays wrong until the next live update or until the page is opened again.

**What should happen:** a new entry shows on the open list by itself (TDR-018; PRD 02 D2-12) and stays there until it has all its numbers (D2-13, D2-15); an entry that has them leaves the list (D2-15).

**To reproduce** (QA of WF-03 on 2027-01-01, `main` @ `82fd573`, finding B1), with Playwright holding back the answer to the first request that carries `X-Live-Update`:

1. Staff A has the waiting list open. Save an entry on another screen and hold A's answer for 4 seconds. Save a second entry. It shows on A, then disappears when the held answer arrives. Seen 3 of 3 times.
2. Staff A has the add dialog open. Save an entry on another screen and hold A's answer for 4 seconds. A saves the last number: the row leaves, then comes back. Seen once, in the one try made.

Without a held answer it was not seen in 9 rounds of three saves at once. During the QA run one live arrival was missed once without any help; it fits this cause, but its answers were not recorded.

**Cause:** `resources/js/hooks/use-live-reload.ts:78` starts a separate async reload for each event, and `resources/js/hooks/use-new-day-reload.ts:41` does the same at midnight. Inertia runs async requests side by side and puts each answer on the page when it arrives, whatever the order, as long as the page is the same (`shouldSetPage` in `@inertiajs/core`). Only a change of the page's address makes it drop the reloads under way, which is why a search kept its result when it was tried the same way.

## WHY — why it matters, and why now

- Staff find the customer to work on from this list (PRD 02 D2-12). A missing customer looks as if they never saved; one who came back looks as if their number wasn't saved.
- The same hook keeps the ready list, search, the printing report, the activity history, accounts, roles, the prefixes, the customer form, the edit screen and the failed-backup notice live. The problem was not tested there.
- T-009 made live reloads async so they never cancel the user's own request (TDR-018). That stays; this task adds the order that was missing.
- It was found on 2027-01-01 by the QA of WF-03, and the user asked to plan the fix.

## HOW — how we will solve it

### Scope

In: the order of live reloads, for every screen that uses `useLiveReload` or `useNewDayReload`.

**Added (2027-01-01, decided with the user while building):** the side menu no longer loads pages before the click (step 4).

Out: the events and channels; what each screen listens to and reloads; the history's 1 second delay; the server; any look or text.

### Data changes

None.

### Steps

1. **One place for live reloads.** Both hooks ask one shared module in `resources/js/hooks/` for a reload of their props, instead of calling `router.reload` themselves. It follows TDR-018:
   a. Nothing under way: reload at once, as now (partial, async, with `X-Live-Update: 1`). Props that several hooks ask for on the **same event** go together in that one reload. On the edit screen one event asks for `photoNumbersToday` and `entry` (`edit/index.tsx:144` and `:66`), and the «البيانات اتغيّرت» warning must still show at once (PRD 02 D2-59 e), not after the other answer.
   b. A live reload under way: remember the props asked for, and when it finishes, whether it worked or failed, do **one** reload with all of them together. Several hooks on one page ask for different props (the waiting list, the customer form, the edit screen, accounts), and none may be lost.
   c. One of the user's own requests finishes: a live reload still under way is dropped without showing its answer, and its props are asked for again. A live reload that finished while that request was under way is also asked for again, because the request's answer can be the older of the two.
   d. The page is left: what its own hooks asked for is forgotten. A prop whose hook is still on screen is still asked for: the failed-backup notice sits in the app shell and shows on every page (PRD 03 D3-42).
2. **Keep what the hooks do now:** the history's delay runs before the reload is asked for; a hook that follows one record still ignores the others; the user's own request is never cancelled; a failed new-day reload is tried again at the next check.
3. **Tests** (TDR-014):
   - Vitest for the shared module: two events during a reload give one more reload after it, with the props of both; a failed reload doesn't stop the next one; an own request finishing drops the reload under way and asks again; a live reload that finished during an own request is asked for again; nothing is asked for after the page is left, except `backupNotice`; two hooks asking on the same event give one reload with the props of both.
   - Vitest: the tests of `use-live-reload`, `create.test.tsx`, and the `index.test.tsx` of the printing report and the ready list check the call to `router.reload`; update them to the new call without dropping a check. The page tests that run the real `useNewDayReload` with a mocked `router` (create, ready, waiting, edit, search, report) may need that mock extended.
   - Playwright in `tests/e2e/`, holding back the first live answer as in "To reproduce": the second customer stays on the list; the customer who just got their number doesn't come back.
4. **No prefetch in the side menu (added 2027-01-01 while building).** Remove `prefetch` from the links of `nav-main.tsx` and the logo of `app-sidebar.tsx`, so a page opened from the menu always has fresh data (TDR-018). Playwright: a customer saved after the mouse passed over the menu link shows on the list when the link is clicked.

## Decisions taken while planning

- **Both cases are fixed here**, the customer who disappears and the one who comes back, because the cause is the same — decided with the user on 2027-01-01; recorded in TDR-018.
- **One live reload at a time, then one more for everything that came meanwhile**, instead of cancelling the older one: with many updates in a row, cancelling each time could keep the screen from updating. When an answer is slow, the newer change shows after it — decided with the user on 2027-01-01; recorded in TDR-018 and architecture.md §7.
- **A reload under way when the user's own request finishes is dropped and asked for again:** this is how the second case is fixed, and it follows from the first decision. It doesn't go against the one before: only the user's own action drops a reload, never another live update.
- **Decided while building (2027-01-01, with the user):** the side menu's `prefetch` is removed. The menu showed a copy of the page loaded when the mouse passed over the link, up to 30 seconds old, so a customer saved in between was missing (reproduced on the waiting list) — recorded in TDR-018.
- **Decided while building (2027-01-01, with the user):** an own request cancelled before its answer came doesn't drop a live reload; only one that finished does — recorded in TDR-018.
- **Decided while building (2027-01-01, with the user):** no time limit on a live reload that gets no answer — recorded in TDR-018.
- **Only WF-03 lists this task**; the other screens are covered by the tests of the shared module — decided with the user on 2027-01-01.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] With the first live answer held back, a second customer shows on the open waiting list and stays — tested (Playwright).
- [x] With a live answer from before the save held back, a customer who just got their last number doesn't come back — tested (Playwright).
- [x] Changes that arrive during a live reload give one more reload with every prop asked for, also when the first one failed — tested (Vitest).
- [x] A live reload that finished during one of the user's own requests is asked for again; after the page is left, nothing is asked for except what is still on screen — tested (Vitest).
- [x] On the edit screen, one event gives one reload with both props, so the «البيانات اتغيّرت» warning is not delayed — tested (Vitest).
- [x] A live reload still never cancels the user's own request, and still carries `X-Live-Update: 1` — tested.
- [x] The history still reloads 1 second after the last event, and the new-day reload is still tried again after a failure — tested.
- [x] A page opened from the side menu shows what was saved after the mouse passed over its link — tested (Playwright).
- [x] An own request cancelled before its answer doesn't drop a live reload — tested (Vitest).
- [x] Definition of Done (tasks/README.md) met.
