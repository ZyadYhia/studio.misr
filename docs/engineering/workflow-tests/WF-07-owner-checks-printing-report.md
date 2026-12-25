# WF-07 — The owner checks what was printed

**صاحب الاستوديو بيراجع تقرير الطباعة**

| | |
|---|---|
| Category | Report and activity history (التقرير وسجل النشاط) |
| Workflow board | [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow |
| Who | staff (prints); studio owner, super admin |
| Starts when | Staff mark photos printed during the day. |
| Ends when | The report shows the right counts for the chosen period. |
| References | PRD 00 D16; PRD 02 D2-33, D2-34, D2-45, D2-46, D2-51, D2-53; PRD 03 D3-13, D3-41, D3-45; TDR-018; design-system.md DS-24 |

## Goal

The owner knows how many photos were printed in any period, in total and per staff member, and can see the customers' names.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | Marking printed from the list, one and all | To do |
| [T-013](../tasks/T-013-search-and-copy.md) | Marking printed from search | To do |
| [T-015](../tasks/T-015-owner-printing-report.md) | The report | To do |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Landing page and access | Done |
| [T-025](../tasks/T-025-print-status.md) | The record of each printing | To do |
| [T-036](../tasks/T-036-print-status-per-photo-in-the-database.md) | The status of each photo in the database | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Owner | Logs in | Lands on «تقرير الطباعة», today |
| 2 | Staff | Mark photos printed | The open report goes up by itself |
| 3 | Owner | Chooses yesterday, the last 7 days, a day or a range | The total and the count per staff member of that period |
| 4 | Owner | Turns on the customer names | The printed names, newest first |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Only the owner and the super admin open the report | PRD 00 D16 | TC-11, TC-12 |
| AC-2 | The total and each staff member's count match the photos printed in the period, each photo on its own, on Cairo days | PRD 00 D16; PRD 02 D2-53 | TC-01, TC-02, TC-05, TC-06, TC-07, TC-08, TC-10 |
| AC-3 | Every printing counts, including reprints and whole-list changes; setting back takes nothing away | PRD 02 D2-34, D2-51 | TC-03, TC-04 |
| AC-4 | Customer names show only when the owner turns them on | PRD 00 D16 | TC-06, TC-09 |
| AC-5 | An open report updates live | TDR-018 | TC-01 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Counts go up live | Owner on the report (today's numbers written down); staff on another browser | 1. Staff mark 2 one-photo entries printed | Total +2 and that staff member +2, without a reload | PRD 00 D16; TDR-018 | Two browsers |
| TC-02 | Two staff members | Two QA staff accounts, one-photo entries | 1. One marks 2, the other 1 | Each has their own count; the total is +3 | PRD 00 D16 | Browser |
| TC-03 | Reprint | A one-photo entry marked printed | 1. Set it back<br>2. Mark it again | Set back: no change. Marked again: +1 | PRD 02 D2-34 | Browser |
| TC-04 | Whole list | 3 ready one-photo entries today | 1. «تمت طباعة الكل»<br>2. «رجوع الكل لـ «لم تُطبع»» | +3 for that staff member, and still +3 after setting back | PRD 02 D2-51 | Browser |
| TC-05 | From search | One complete one-photo entry | 1. Mark it printed from search | +1 | PRD 02 D2-34 | Browser |
| TC-06 | Entry with 3 photos | One complete QA entry with 3 photo numbers | 1. Mark one photo printed<br>2. Then the other two<br>3. Turn the names on | +1, then +2; the names list has 3 rows for the customer, one per photo number | PRD 00 D16; PRD 02 D2-53 | Browser |
| TC-07 | Periods | QA printings today, yesterday, 7 days ago and 8 days ago | 1. Choose «النهاردة», «امبارح», «آخر 7 أيام», a day, a range | Each shows only its printings; «آخر 7 أيام» has the printing of 7 days ago and not the one of 8 days ago | PRD 00 D16; PRD 02 D2-46 | Browser |
| TC-08 | Around midnight in Cairo | None | 1. Run T-015's tests for Cairo day limits | They pass | T-015 AC 2 | Automated test |
| TC-09 | Customer names | Owner, today | 1. Turn the names on<br>2. «الأقدم أولاً»<br>3. Turn them off<br>4. Open the report again | The printed names with number, entry time and who printed; the order changes by entry time; off hides them; opening again starts newest first | PRD 00 D16; PRD 02 D2-45; Report design | Browser |
| TC-10 | A period with no printings | A day with none | 1. Choose it | The total is 0 | PRD 00 D16 | Browser |
| TC-11 | Access | Staff, then "عميل" | 1. Look at the menu<br>2. Type `/reports/printing` | Staff: no menu item, 403 page. "عميل": back to the form | PRD 00 D16; DS-25 | Browser |
| TC-12 | Super admin | Super admin | 1. Open the report | Same report and numbers as the owner | PRD 00 D16 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | النهاردة — مع أسماء العملاء | T-015 · تقرير الطباعة | owner | Arabic, light, PC |
| DC-02 | من غير أسماء العملاء | T-015 · تقرير الطباعة | owner | Arabic, light, PC |
| DC-03 | آخر 7 أيام | T-015 · تقرير الطباعة | owner | Arabic, light, PC |
| DC-04 | يوم محدد | T-015 · تقرير الطباعة | owner | Arabic, light, PC |
| DC-05 | فترة من – إلى | T-015 · تقرير الطباعة | owner | Arabic, light, PC |
| DC-06 | الوضع الداكن | T-015 · تقرير الطباعة | owner | Arabic, dark, PC |
| DC-07 | English (LTR) | T-015 · تقرير الطباعة | owner | English, light, PC |
| DC-08 | عرض الموبايل | T-015 · تقرير الطباعة | owner | Arabic, light, phone |

## Not covered here

- The work of marking entries printed: [WF-04](WF-04-print-the-days-photos.md) and [WF-05](WF-05-find-and-copy-caption.md).

## Open questions

None.
