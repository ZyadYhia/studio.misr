# WF-03 — Add photo numbers from the waiting list

**إضافة أرقام الصور من «في انتظار رقم الصورة»**

| | |
|---|---|
| Category | Photo numbers and printing (أرقام الصور والطباعة) |
| Workflow board | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow |
| Who | "عميل" (saves the entry); staff, studio owner, super admin |
| Starts when | A customer saved an entry without a photo number. |
| Ends when | The entry has all its photo numbers and is in today's «جاهز للطباعة». |
| References | PRD 02 D2-1 – D2-3, D2-12 – D2-16, D2-19, D2-22 – D2-24, D2-26, D2-39, D2-41, D2-45, D2-49, D2-50, D2-54, D2-57; PRD 03 D3-24, D3-41; TDR-018; design-system.md DS-24, DS-30, DS-48 |

## Goal

After the shoot, staff find the right customer in the waiting list and add the camera's photo numbers, so the entry becomes ready for printing.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | Prefixes | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The entries that wait | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | The waiting list and adding numbers | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | The ready list the entry moves to | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu, access, landing page | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The add photo number dialog's place and shade (DC-02 – DC-04) | Done |
| [T-047](../tasks/T-047-hide-mobile-on-the-waiting-list.md) | No mobile on the list for a role without "See customer mobile" | Done |
| [T-048](../tasks/T-048-history-row-with-the-same-photo-number-twice.md) | The history row of an entry with the same number twice | Done |
| [T-050](../tasks/T-050-a-late-live-answer-never-replaces-newer-data.md) | The list stays right when a live update's answer arrives late | Done |
| [T-051](../tasks/T-051-fresh-data-after-back-or-forward.md) | The list is up to date after the browser's Back or Forward button | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Customer | Saves their data on the tablet | The entry appears on the open waiting list by itself |
| 2 | Staff | Finds the customer by name, entry time or last 4 digits of the mobile | Newest first; each row shows how many numbers are added |
| 3 | Staff | «إضافة رقم الصورة»: picks the prefix, types the number, «حفظ» | With all numbers added: «تم الحفظ — انتقل إلى «جاهز للطباعة»» |
| 4 | Staff | For several photos, adds them together or one at a time | The entry stays until the last one is added |
| 5 | Staff | Opens «جاهز للطباعة» | The entry is there, under today |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | A new entry appears on open waiting lists without a reload, and stays there | TDR-018; PRD 02 D2-13 | TC-01, TC-11, TC-17, TC-19 |
| AC-2 | The list holds every entry missing a photo number, from all days, newest first | PRD 02 D2-12, D2-13 | TC-04, TC-07 |
| AC-3 | Staff can tell customers apart by name, time and last 4 mobile digits, and find them by name or mobile | PRD 02 D2-2, D2-12, D2-57 | TC-01, TC-05, TC-06, TC-14 |
| AC-4 | The number is saved exactly as typed with the chosen prefix | PRD 02 D2-16, D2-22, D2-23 | TC-02, TC-09, TC-13 |
| AC-5 | An entry leaves the list only when all its numbers are added, and is then in the ready list of that day | PRD 02 D2-15, D2-41 | TC-02, TC-03, TC-04, TC-10, TC-11, TC-18, TC-19 |
| AC-6 | A number used today warns and never blocks | PRD 02 D2-3 | TC-08 |
| AC-7 | "عميل" can't open the list | PRD 03 D3-8 | TC-12 |
| AC-8 | Without "See customer mobile" the list shows no mobile and doesn't search by it | PRD 02 D2-54 g | TC-15 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | From the tablet to the list, live | Tablet and staff list open | 1. Save an entry on the tablet | It appears at the top of the staff list without a reload, with name, time and last 4 digits | PRD 02 D2-12; TDR-018 | Two browsers |
| TC-02 | One photo to ready | Staff, a waiting QA entry | 1. «إضافة رقم الصورة»<br>2. Type `0045`<br>3. «حفظ»<br>4. Open «جاهز للطباعة» | The dialog opens on the default prefix; the toast says it moved; the entry leaves this list and is in today's ready list as prefix + `0045` | PRD 02 D2-15, D2-16, D2-26, D2-41 | Browser |
| TC-03 | Three photos, one at a time | Staff, a QA entry with 3 photos | 1. Add one number<br>2. Reload<br>3. Add the last two | After the first: «تم الحفظ — متبقي 2 رقم» and «1 من 3» on the row, still in the list; after the last it moves | PRD 02 D2-14, D2-15; Waiting design | Browser |
| TC-04 | Saved yesterday, numbered today | Staff, a QA entry saved yesterday | 1. Find it<br>2. Add its number<br>3. Open the ready list | It was still waiting; it is now under today, not yesterday | PRD 02 D2-13, D2-41 | Browser |
| TC-05 | Same name, different mobiles | Staff, two QA entries with one name | 1. Look at both rows<br>2. Search by the last 4 digits | The digits tell them apart; the search leaves one | PRD 02 D2-2, D2-12 | Browser |
| TC-06 | Search with no result | Staff | 1. Search a name that doesn't exist | «مفيش نتائج» with its hint | Waiting design | Browser |
| TC-07 | Sort | Staff, several entries | 1. Choose «الأقدم أولاً»<br>2. Search<br>3. Open the screen again | The order changes and is kept while searching; opening again starts newest first | PRD 02 D2-45 | Browser |
| TC-08 | Number used today | Staff | 1. Type a prefix + number already saved today<br>2. «حفظ» | The warning shows before saving; the save works | PRD 02 D2-3, D2-50 | Browser |
| TC-09 | Prefix rules | Staff | 1. Try to type a prefix by hand<br>2. Pick another prefix<br>3. Type Arabic digits | The prefix is chosen from the list only; Arabic digits are refused with «اكتب الأرقام بالإنجليزي (0–9)» | PRD 02 D2-22, D2-23, D2-49 | Browser |
| TC-10 | Cancel | Staff, dialog open with a number | 1. «إلغاء» | Nothing is saved; the entry still waits | Waiting design | Browser |
| TC-11 | Two staff, same entry | Two staff lists open | 1. On A add the number | On B the entry leaves the list without a reload | TDR-018 | Two browsers |
| TC-12 | Access | "عميل" | 1. Type `/entries/waiting` | Back to the customer form | PRD 03 D3-8 | Browser |
| TC-13 | History | Owner | 1. Open «سجل النشاط» after TC-02 | A «إضافة رقم صورة» row with who, when and the full number | PRD 03 D3-24, D3-51 | Browser |
| TC-14 | Name without its hamza (built by T-013) | A waiting entry named «أحمد» | 1. Search «احمد» | It is found | PRD 02 D2-57 | Browser |
| TC-15 | Role without the mobile | A QA role with "Add photo number" and not "See customer mobile"; a waiting QA entry with a mobile | 1. Open the list<br>2. Open the add dialog<br>3. Search the last 4 digits<br>4. Search the name | No mobile column and no digits in the dialog; «بحث بالاسم»; the digits find nobody, «جرّب اسم تاني.»; the name is found | PRD 02 D2-54 g | Browser |
| TC-16 | Same number twice in one entry | Staff, a QA entry with 2 photos; the development server running; owner | 1. Save the same number in both fields<br>2. Owner opens «سجل النشاط» | The save works; the row shows the number twice; no error in the console | PRD 02 D2-3, D2-50; T-048 | Browser |
| TC-17 | Two customers close together, the first update's answer late | Staff A's list open, with the answer to its first live reload held back for 4 seconds; a second person | 1. The second person saves an entry<br>2. While A's answer is held, they save another | Both entries are on A's list after the held answer arrives, and both stay | TDR-018; PRD 02 D2-13 | Two browsers |
| TC-18 | A number saved while an older update's answer is late | Staff A, the add dialog open on a QA entry missing one number; a second person | 1. The second person saves an entry; A's answer is held back for 4 seconds<br>2. While it is held, A saves the last number | The entry leaves A's list and doesn't come back; the new entry shows | TDR-018; PRD 02 D2-15 | Two browsers |
| TC-19 | Back to the list after changes | Staff A's list open with a QA entry missing one number; a second person | 1. A opens another page from the menu<br>2. The second person saves a new entry and adds the last number of the first one<br>3. A presses the browser's Back button<br>4. The same once more, coming to the list with Forward | The new entry shows and the one with its number is gone, without a refresh or another live update | TDR-018; PRD 02 D2-13, D2-15; T-051 | Two browsers |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data. **Added (2026-12-29):** the «تعديل» button on the rows of the waiting list is built by T-014; until it is Done, its absence is not a difference.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | القائمة — 8 في الانتظار | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-02 | إضافة رقم الصورة — صورة واحدة | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-03 | كذا رقم لنفس العميل — 1 من 3 مضاف | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-04 | رقم مكرر النهاردة — تحذير، والحفظ مسموح | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-05 | بعد الحفظ — العميل اتنقل لـ «جاهز للطباعة» | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-06 | بحث من غير نتائج | T-011 · في انتظار رقم الصورة | staff | Arabic, light, PC |
| DC-07 | الوضع الداكن | T-011 · في انتظار رقم الصورة | staff | Arabic, dark, PC |
| DC-08 | English (LTR) | T-011 · في انتظار رقم الصورة | staff | English, light, PC |
| DC-09 | عرض الموبايل | T-011 · في انتظار رقم الصورة | staff | Arabic, light, phone |
| DC-10 | من غير صلاحية رؤية الموبايل | T-011 · في انتظار رقم الصورة | a role without "See customer mobile" | Arabic, light, PC |
| DC-11 | من غير الموبايل — إضافة رقم الصورة | T-011 · في انتظار رقم الصورة | a role without "See customer mobile" | Arabic, light, PC |
| DC-12 | من غير الموبايل — بحث من غير نتائج | T-011 · في انتظار رقم الصورة | a role without "See customer mobile" | Arabic, light, PC |

## Not covered here

- Correcting a number already added: [WF-06](WF-06-fix-customer-data-or-photo-number.md).
- Printing: [WF-04](WF-04-print-the-days-photos.md).

## Open questions

None.
