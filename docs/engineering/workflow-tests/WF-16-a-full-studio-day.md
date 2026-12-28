# WF-16 — A full studio day, from the tablet to the report

**يوم كامل في الاستوديو من التابلت للتقرير**

| | |
|---|---|
| Category | Across all stages (اليوم الكامل) |
| Workflow board | None of its own (see the note below) |
| Who | "عميل", staff, studio owner |
| Starts when | Tablet, staff PC and owner PC are logged in. |
| Ends when | Every customer of the day is printed, counted and traceable. |
| References | docs/README.md "The flow"; PRD 00 D14, D18 – D20; PRD 01 D1-20; PRD 02 D2-12, D2-15, D2-31, D2-34, D2-41, D2-53; TDR-018 |

## Goal

The whole system works together: a customer's words go from the tablet to the printed photo without retyping, and the owner sees it counted.

> Not a board of its own: it follows `docs/README.md` "The flow" across the boards. Run it after the workflows it links have passed.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | Themes and languages | Done |
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | Prefixes | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The entry form | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | The waiting list | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | The ready list | To do |
| [T-013](../tasks/T-013-search-and-copy.md) | Search and copy | To do |
| [T-014](../tasks/T-014-editing-entries.md) | Corrections | To do |
| [T-015](../tasks/T-015-owner-printing-report.md) | The report | To do |
| [T-016](../tasks/T-016-activity-history.md) | The history | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Navigation | Done |
| [T-025](../tasks/T-025-print-status.md) | The print status | Done |
| [T-036](../tasks/T-036-print-status-per-photo-in-the-database.md) | The status of each photo in the database | Done |
| [T-037](../tasks/T-037-one-live-event-for-several-history-rows.md) | One live history event for several rows | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | The connection indicator in the header | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | One place and shade for every dialog | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Customer | Saves their data on the tablet | «شكرًا لك، اتفضل للمصور»; staff see the entry ([WF-01](WF-01-customer-enters-data-on-tablet.md)) |
| 2 | Staff | Add the photo number after the shoot | It moves to «جاهز للطباعة» ([WF-03](WF-03-add-photo-numbers-from-waiting-list.md)) |
| 3 | Staff | Fix a mistake the customer noticed, within 10 minutes | The new data everywhere ([WF-06](WF-06-fix-customer-data-or-photo-number.md)) |
| 4 | Staff | Search the number and copy each field into Photoshop | The exact text ([WF-05](WF-05-find-and-copy-caption.md)) |
| 5 | Staff | Print and mark it | «تمت الطباعة» ([WF-04](WF-04-print-the-days-photos.md)) |
| 6 | Owner | Looks at the report and the history | Counted and traceable ([WF-07](WF-07-owner-checks-printing-report.md), [WF-08](WF-08-trace-an-action-in-the-history.md)) |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | The text pasted in Photoshop is exactly what the customer typed or staff corrected | PRD 00 D14; PRD 02 D2-7 | TC-01, TC-02 |
| AC-2 | Each step shows on the next person's open screen without a reload | TDR-018 | TC-01, TC-08 |
| AC-3 | At any moment, every customer is in exactly one place: waiting, ready or printed | PRD 02 D2-15; PRD 00 D14 | TC-02, TC-03, TC-04, TC-05, TC-06, TC-07 |
| AC-4 | The day's report and history match what was done | PRD 02 D2-34; PRD 03 D3-24 | TC-01, TC-04, TC-06, TC-07 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | One customer, start to end | Three browsers: tablet, staff, owner on the report | 1. Do the six steps above for one customer with one photo, without reloading any screen | Each screen changes by itself; the pasted text equals the saved text; the report is +1; the history has every step | README "The flow"; TDR-018 | Two browsers |
| TC-02 | Two people with the same name | Tablet and staff | 1. Save two entries with one name and different mobiles<br>2. Number each one<br>3. Search each number | Each number leads to its own customer | PRD 02 D2-12 | Two browsers |
| TC-03 | Siblings, a caption each | Tablet and staff | 1. Save 2 photos with different captions<br>2. Add a number to one only | One is ready, the other still waits | PRD 00 D19, D20; PRD 02 D2-15 | Two browsers |
| TC-04 | One customer, 3 photos, same caption | Tablet and staff | 1. Save<br>2. Add 2 numbers<br>3. Search one of them<br>4. Add the third<br>5. Search each number<br>6. Print one photo<br>7. Then the rest | With 2 of 3 it waits and can't be marked printed; with 3 it is ready, and each number finds the same entry; it leaves the ready list only after all 3 are printed, and the report is +3 | PRD 02 D2-14, D2-15, D2-42, D2-53; PRD 00 D16 | Two browsers |
| TC-05 | A customer who leaves | A QA entry saved yesterday with no number | 1. Look at the waiting list today | It is still waiting; nothing was deleted | PRD 02 D2-13 | Browser |
| TC-06 | The end of the day | 5 ready one-photo entries, 1 already printed | 1. «تمت طباعة الكل»<br>2. Refresh<br>3. Open the report | The ready list is empty; the report counts each printing once for the right person | PRD 02 D2-51 | Browser |
| TC-07 | A wrong print | After TC-06 | 1. Find one entry in search<br>2. Set it back<br>3. Print it again | It returns to the ready list, then leaves after a refresh; the report is +1 more | PRD 02 D2-32, D2-34, D2-52 | Browser |
| TC-08 | Reverb is down | Staff and tablet; Reverb started by this run | 1. Stop Reverb<br>2. Save an entry on the tablet<br>3. Reload the staff list<br>4. Start Reverb | The save works; the entry is there after the reload; the staff header shows not connected, then connected | TDR-018; DS-27 | Two browsers |

## Not covered here

- The details of each stage: its own workflow. This one checks that the stages fit together.

## Open questions

None.
