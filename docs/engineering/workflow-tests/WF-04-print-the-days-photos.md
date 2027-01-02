# WF-04 — Print the day's photos

**طباعة صور اليوم من «جاهز للطباعة»**

| | |
|---|---|
| Category | Photo numbers and printing (أرقام الصور والطباعة) |
| Workflow board | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow |
| Who | staff, studio owner, super admin |
| Starts when | Entries with all their photo numbers are in «جاهز للطباعة». |
| Ends when | Everything printed is marked, every printing is counted, and the list shows only what is left. |
| References | PRD 02 D2-9, D2-15, D2-18, D2-31 – D2-34, D2-37, D2-41, D2-42, D2-45, D2-51 – D2-53, D2-55, D2-56; PRD 03 D3-24; TDR-018; design-system.md DS-24, DS-38, DS-39 |

## Goal

Staff print what is ready, day by day, and mark it printed one by one or all at once, always able to set a mistake back.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | Entries become ready | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | The ready list and its two buttons | Done |
| [T-013](../tasks/T-013-search-and-copy.md) | Setting back from search | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu and access | Done |
| [T-025](../tasks/T-025-print-status.md) | The print status of each photo, the photo dialog, and the change of several entries | Done |
| [T-036](../tasks/T-036-print-status-per-photo-in-the-database.md) | The status of each photo in the database | Done |
| [T-037](../tasks/T-037-one-live-event-for-several-history-rows.md) | One live history event for several rows | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The place and shade of the photo dialog and the confirmations | Done |
| [T-052](../tasks/T-052-whole-list-buttons-side-by-side-on-a-phone.md) | The two whole-list buttons side by side on a phone (DC-20) | Done |
| [T-053](../tasks/T-053-toasts-as-wide-as-their-text.md) | The message with the number skipped on one line (DC-08) | Done |
| [T-054](../tasks/T-054-toast-close-button-without-a-background-in-dark.md) | The close button of the messages in dark | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Staff | Opens «جاهز للطباعة» | Today, oldest first |
| 2 | Staff | Prints a photo, presses «تمت الطباعة» on its row | The row stays with the printed badge |
| 3 | Staff | For a customer with several photos, ticks the photos printed in the dialog and presses «حفظ» | The row stays «لم تُطبع» with «طُبع 1 من 3» until all are printed |
| 4 | Staff | Or prints the whole day, presses «تمت طباعة الكل» and confirms | Every row left is marked; a message gives the number |
| 5 | Staff | Made a mistake: sets one row or all shown rows back | They are «لم تُطبع» again |
| 6 | Staff | Refreshes the page or chooses another day | The printed rows are gone |
| 7 | Staff | Later mistake: finds the entry in search and sets it back | It returns to its day in the list |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | The list shows complete, not-printed entries of the chosen Cairo day, today first, oldest first | PRD 02 D2-15, D2-18, D2-41, D2-56 | TC-02, TC-05, TC-18, TC-19, TC-21, TC-23, TC-24 |
| AC-2 | A row marked here stays until a refresh or a day change; one marked elsewhere leaves at once | PRD 02 D2-52 | TC-01, TC-02, TC-03, TC-06, TC-16, TC-17 |
| AC-3 | «تمت طباعة الكل» marks every photo not printed yet of every entry of the chosen day, only after confirming and with no photo dialog | PRD 02 D2-51 | TC-09, TC-10, TC-13 |
| AC-4 | «رجوع الكل» sets back only the photos marked on this screen, in the rows shown as printed, only after confirming | PRD 02 D2-51 | TC-11, TC-12, TC-13 |
| AC-5 | An entry changed by someone else is skipped in a whole-list change and refused in a single one, never overwritten | PRD 02 D2-37, D2-51, D2-55, D2-56 | TC-14, TC-15, TC-25, TC-27 |
| AC-6 | A printed entry can always be set back, also from search | PRD 02 D2-32, D2-42 | TC-01, TC-04, TC-07 |
| AC-7 | Every change is in the activity history | PRD 03 D3-24 | TC-20 |
| AC-8 | Each photo has its own status: several photos open the dialog with every photo ticked, and the entry is printed only when all its photos are | PRD 02 D2-53 | TC-05, TC-06, TC-07, TC-08, TC-13 |
| AC-9 | A change that fails to save changes nothing and says so, keeping the ticks in the dialog, or the whole-list confirmation open | PRD 02 D2-55, D2-56 | TC-22, TC-28 |
| AC-10 | The number in the whole-list confirmation follows the list while it is open | PRD 02 D2-56 | TC-26 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Mark one, set it back | Staff, 3 QA entries ready today | 1. «تمت الطباعة» on the second row<br>2. «رجوع لـ «لم تُطبع»» on it | The row stays in place with the printed badge, then is not printed again | PRD 02 D2-9, D2-32, D2-52 | Browser |
| TC-02 | Printed row leaves on refresh | After marking one row | 1. Refresh | The row is gone, the others stay | PRD 02 D2-52 | Browser |
| TC-03 | Printed row leaves on a day change | After marking one row | 1. Choose yesterday<br>2. Back to today | The row is gone | PRD 02 D2-52 | Browser |
| TC-04 | Set back from search | An entry printed earlier, not in the list | 1. Find it in search<br>2. «رجوع لـ «لم تُطبع»»<br>3. Open its day in the ready list | It is back in the list | PRD 02 D2-32, D2-51 | Browser |
| TC-05 | Several photos, one printed | Staff, a ready QA entry with 3 photos | 1. «تمت الطباعة» on its row<br>2. Untick the second and third photo<br>3. «حفظ»<br>4. Refresh | The dialog opens with the 3 photos ticked; then the row is still «لم تُطبع» with «طُبع 1 من 3», and it is still there after the refresh | PRD 02 D2-52, D2-53; DS-39 | Browser |
| TC-06 | Print the rest | After the case before | 1. «تمت الطباعة» on the row<br>2. Leave every photo ticked<br>3. «حفظ» | The row shows the printed badge; it leaves on a refresh | PRD 02 D2-52, D2-53 | Browser |
| TC-07 | Set one photo back | The 3-photo entry printed and still shown | 1. «رجوع لـ «لم تُطبع»»<br>2. Look at «حفظ»<br>3. Untick one photo<br>4. «حفظ» | «حفظ» is disabled until a photo is unticked; then the row is «لم تُطبع» with «طُبع 2 من 3» | PRD 02 D2-32, D2-53 | Browser |
| TC-08 | Cancel the photo dialog | A ready QA entry with several photos | 1. Open the dialog<br>2. Untick a photo<br>3. «إلغاء» | Nothing changes | PRD 02 D2-53 | Browser |
| TC-09 | Mark all | Staff, 3 not printed today, 1 yesterday | 1. «تمت طباعة الكل»<br>2. Read the dialog<br>3. Confirm | The title says «3 عملاء»; the 3 are printed; the toast says 3; yesterday's entry is unchanged; the button is disabled | PRD 02 D2-51; DS-38 | Browser |
| TC-10 | Mark all, cancel | Staff | 1. «تمت طباعة الكل»<br>2. «إلغاء» | Nothing changes | PRD 02 D2-51 | Browser |
| TC-11 | Set all back | After the case «Mark all», before a refresh | 1. «رجوع الكل لـ «لم تُطبع»»<br>2. Confirm | All shown rows are not printed again; the button disappears | PRD 02 D2-51; DS-38 | Browser |
| TC-12 | Set all back covers shown rows only | Two entries marked, page refreshed, a third marked | 1. «رجوع الكل لـ «لم تُطبع»»<br>2. Confirm | The dialog says one customer; only the third is set back | PRD 02 D2-51 | Browser |
| TC-13 | Mark all with several photos | A ready one-photo entry and a 3-photo entry with 1 photo printed and the page refreshed | 1. «تمت طباعة الكل»<br>2. Confirm<br>3. «رجوع الكل لـ «لم تُطبع»»<br>4. Confirm | No photo dialog opens and both are printed; after setting back, the 3-photo entry shows «طُبع 1 من 3»: the photo printed earlier stays printed | PRD 02 D2-51, D2-53 | Browser |
| TC-14 | Someone else changes one entry | Two staff screens; B cut off from live updates | 1. On A mark one entry<br>2. On B «تمت طباعة الكل»<br>3. Confirm | The others are marked; the message says how many were changed and that 1 was skipped; the entry keeps A's change, counted once | PRD 02 D2-37, D2-51 | Two browsers |
| TC-15 | Single change on old data | Two staff screens; B cut off from live updates | 1. On A mark an entry<br>2. On B mark the same one | B's change is refused: the toast «حد تاني غيّر بيانات العميل ده. الشاشة اتحدثت بآخر نسخة.» shows with the latest data; with several photos the dialog closes | PRD 02 D2-37, D2-55; T-025 AC 3 | Two browsers |
| TC-16 | Printed on another device | Two staff screens with live updates | 1. On A mark an entry | On B it leaves the list at once | PRD 02 D2-52; TDR-018 | Two browsers |
| TC-17 | Live update keeps my printed rows | Two staff screens | 1. On A mark a row<br>2. On B make another entry ready | On A the new entry appears and the printed row stays | PRD 02 D2-52; T-012 step 6 | Two browsers |
| TC-18 | Days and sort | Entries ready today and yesterday | 1. Choose yesterday<br>2. «الأحدث أولاً»<br>3. Back to today<br>4. Open the screen again | Each day shows its own entries; the order is kept between days; opening again starts today, oldest first | PRD 02 D2-18, D2-45 | Browser |
| TC-19 | Empty day | A day with nothing ready | 1. Choose it | «مفيش حاجة جاهزة للطباعة في اليوم ده.» and its hint | PRD 02 D2-52; DS-38 | Browser |
| TC-20 | History | Owner, after the cases above | 1. Open «سجل النشاط» | One row per entry changed, «تمت الطباعة» or set back, with who, when and the photo numbers changed | PRD 02 D2-51; PRD 03 D3-24, D3-51; T-025 step 16 | Browser |
| TC-21 | Access | "عميل" | 1. Type `/entries/ready` | Back to the customer form | PRD 03 D3-8 | Browser |
| TC-22 | The save fails | Staff, a ready one-photo entry and a 3-photo entry; server requests blocked | 1. «تمت الطباعة» on the one-photo row<br>2. Open the dialog of the other, untick a photo, «حفظ» | A toast says «البيانات متحفظتش، حاول تاني» and the row stays «لم تُطبع»; the dialog stays open with the same ticks and the same text in red | PRD 02 D2-55; DS-39 | Browser |
| TC-23 | Entered on another day | An entry entered yesterday whose last photo number is added today | 1. Open the list | It is under today, with «امبارح» under its time; an entry entered today shows the time only | PRD 02 D2-41, D2-56 | Browser |
| TC-24 | Future or wrong date | Staff | 1. Try a day after today in the date field<br>2. Type a future date, then a wrong one, in the page's address | The field doesn't take it; both addresses open today | PRD 02 D2-56 | Browser |
| TC-25 | A printed row changed elsewhere | Two staff screens; A cut off from live updates; a 2-photo entry marked printed on A and still shown | 1. On B set one of its photos back from search<br>2. On A «رجوع لـ «لم تُطبع»», untick a photo, «حفظ» | The change is refused with the warning; the row stays with its latest status, and a second try is saved | PRD 02 D2-55, D2-56 | Two browsers |
| TC-26 | List changes while confirming | Two staff screens | 1. On A open «تمت طباعة الكل»<br>2. On B make another entry ready<br>3. On B mark every entry printed | On A the number goes up by one, then the dialog closes by itself when nothing is left | PRD 02 D2-56 | Two browsers |
| TC-27 | Everyone skipped | Two staff screens; B cut off from live updates | 1. On A mark every entry<br>2. On B «تمت طباعة الكل» and confirm | A warning gives only the number skipped; nothing is counted twice | PRD 02 D2-51, D2-56 | Two browsers |
| TC-28 | The whole-list save fails | Staff, 2 entries ready; server requests blocked | 1. «تمت طباعة الكل» and confirm | The confirmation stays open with «البيانات متحفظتش، حاول تاني»; the rows stay «لم تُطبع» | PRD 02 D2-56; DS-38 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | النهاردة — الأقدم أولاً. اللي اتسجل في يوم تاني بيظهر يومه تحت الساعة | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-02 | امبارح | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-03 | بعد «تمت الطباعة» — الصف بيفضل لحد تحديث الصفحة | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-04 | الأحدث أولاً | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-05 | تأكيد «تمت طباعة الكل» — الرسالة فيها عدد العملاء | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-06 | بعد «تمت طباعة الكل» — زرار الرجوع بيظهر، والصفوف بتفضل لحد تحديث الصفحة أو تغيير اليوم | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-07 | تأكيد «رجوع الكل لـ لم تُطبع» — الصفوف الظاهرة اللي اتعلّمت بس | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-08 | مستخدم تاني غيّر عميل في نفس اللحظة — الباقي بيتغيّر، والرسالة بتقول كام واحد اتساب | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-09 | القائمة فاضية — بعد تحديث الصفحة والكل مطبوع | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-10 | طُبع 1 من 3 — بعد الحفظ: العميل بيفضل «لم تُطبع» في القائمة لحد ما كل صوره تتطبع | T-012 · جاهز للطباعة | staff | Arabic, light, PC |
| DC-11 | الوضع الداكن | T-012 · جاهز للطباعة | staff | Arabic, dark, PC |
| DC-12 | English (LTR) | T-012 · جاهز للطباعة | staff | English, light, PC |
| DC-13 | عرض الموبايل | T-012 · جاهز للطباعة | staff | Arabic, light, phone |
| DC-14 | جاهز للطباعة — بعد «تمت الطباعة» لصفين | T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-15 | عميل عنده أكتر من صورة — «تمت الطباعة» بتفتح الـ modal وكل الصور متعلّم عليها، ويشيل العلامة من اللي لسه ما اتطبعتش | T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-16 | طُبع 1 من 3 — بعد الحفظ: العميل بيفضل «لم تُطبع» في القائمة لحد ما كل صوره تتطبع | T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-17 | رجوع صورة واحدة لـ «لم تُطبع» — من نفس الـ modal: يشيل العلامة من الصورة ويحفظ | T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-18 | الوضع الداكن | T-025 · حالة الطباعة | staff | Arabic, dark, PC |
| DC-19 | English (LTR) | T-025 · حالة الطباعة | staff | English, light, PC |
| DC-20 | عرض الموبايل | T-025 · حالة الطباعة | staff | Arabic, light, phone |
| DC-21 | الوضع الداكن — اختيار الصور اللي اتطبعت | T-025 · حالة الطباعة | staff | Arabic, dark, PC |
| DC-22 | English (LTR) — اختيار الصور اللي اتطبعت | T-025 · حالة الطباعة | staff | English, light, PC |
| DC-23 | عرض الموبايل — اختيار الصور اللي اتطبعت | T-025 · حالة الطباعة | staff | Arabic, light, phone |

## Not covered here

- Whether the printings are counted right in the report: [WF-07](WF-07-owner-checks-printing-report.md).
- Copying the caption into Photoshop: [WF-05](WF-05-find-and-copy-caption.md).

## Open questions

None.
