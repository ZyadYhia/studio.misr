# WF-05 — Find a customer by photo number and copy the caption

**البحث برقم الصورة ونسخ البيانات**

| | |
|---|---|
| Category | Search and editing (البحث والتعديل) |
| Workflow board | [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow |
| Who | staff, studio owner, super admin |
| Starts when | A photo is open in Photoshop and its number is known. |
| Ends when | Each field was copied exactly, and the entry is marked printed. |
| References | PRD 02 D2-4 – D2-9, D2-11, D2-17, D2-20, D2-21, D2-25, D2-27 – D2-32, D2-42, D2-45 – D2-47, D2-53, D2-55, D2-57, D2-59; PRD 03 D3-8, D3-23, D3-36, D3-54; TDR-008; TDR-010; TDR-018; design-system.md DS-24, DS-39, DS-42 |

## Goal

While editing in Photoshop, staff find the customer by photo number and copy each field without retyping, then mark the photo printed.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | The app shell, languages and themes | Done |
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | Photo numbers on entries | Done |
| [T-013](../tasks/T-013-search-and-copy.md) | Search and copy | Done |
| [T-014](../tasks/T-014-editing-entries.md) | The edit button in the results | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history link's target | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu and access | Done |
| [T-025](../tasks/T-025-print-status.md) | Print status from a result | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | The look of the login and the app shell | Done |
| [T-034](../tasks/T-034-match-tables-fields-and-badges-to-designs.md) | The look of fields and badges | Done |
| [T-036](../tasks/T-036-print-status-per-photo-in-the-database.md) | The status of each photo in the database | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The photo dialog's place and shade (DC-13) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The looks of the Select and the shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The looks of the menu and the theme switch | Done |
| [T-053](../tasks/T-053-toasts-as-wide-as-their-text.md) | The width of the copy message | Done |
| [T-054](../tasks/T-054-toast-close-button-without-a-background-in-dark.md) | The close button of the copy message in dark | Done |
| [T-055](../tasks/T-055-name-or-mobile-searches-all-days.md) | A name or a mobile searches all days | Done |
| [T-056](../tasks/T-056-calendar-icon-of-a-search-result.md) | The calendar icon of a result | To do |
| [T-057](../tasks/T-057-search-result-header-on-one-line.md) | The header of a result on one line at 1280 px | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Staff | Opens «البحث» | Today's results, newest first |
| 2 | Staff | Types part of the photo number | Every number that contains it, whatever its prefix |
| 3 | Staff | Not there: «عرض الأقدم», a date, a name or a mobile | Older results, each with its date. A name or a mobile searches all days by itself, under «كل النتائج» |
| 4 | Staff | Presses «نسخ» on a field, pastes it in Photoshop, then the next field | «تم نسخ «الاسم»»; the entry is unchanged |
| 5 | Staff | Prints and presses «تمت الطباعة» on the result | The badge changes |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Part of a number finds every number that contains it, ignoring prefixes | PRD 02 D2-17, D2-25, D2-57 | TC-01, TC-17 |
| AC-2 | Today shows first; older results, dates, name, mobile and status narrow or widen the search | PRD 02 D2-11, D2-20, D2-21, D2-27, D2-28, D2-45, D2-46, D2-47, D2-57; PRD 03 D3-54 | TC-04, TC-05, TC-06, TC-07, TC-08, TC-09, TC-11, TC-18, TC-19, TC-20, TC-21, TC-24, TC-25, TC-26, TC-27 |
| AC-3 | Each field is copied exactly and copying changes nothing | PRD 02 D2-7, D2-31, D2-57 | TC-02, TC-03, TC-22 |
| AC-4 | A result can be marked printed only when all its numbers are added; a printed photo can always be set back | PRD 02 D2-9, D2-32, D2-42, D2-53, D2-55 | TC-10, TC-11, TC-12, TC-16, TC-28, TC-29 |
| AC-5 | Open results update live | TDR-018 | TC-13, TC-30 |
| AC-6 | "عميل" can't search; staff don't see who entered the data; no mobile without its permission | PRD 02 D2-30, D2-57; PRD 03 D3-8 and its permission table; TDR-010 | TC-14, TC-15, TC-23, TC-31, TC-32 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Search by part of the number | QA entries today: IMG_0045, IMG_0145, DSC_1450, IMG_0046 | 1. Type `45`<br>2. Then `0045` | `45` finds the first three; `0045` finds only the first | PRD 02 D2-17, D2-25 | Browser |
| TC-02 | Copy each field | A result with name and both extra infos | 1. Copy each field and paste it in a text field | The pasted text is exactly the saved text; «تم نسخ «…»» shows each time; there is no "copy all" | PRD 02 D2-7 | Browser |
| TC-03 | Copy changes nothing | After TC-02 | 1. Reload<br>2. Look at the status and the history | Status unchanged; no new history row | PRD 02 D2-31 | Browser |
| TC-04 | Show older | A matching entry today and one 10 days ago | 1. Search<br>2. «عرض الأقدم» | Today only, then both, each with its date | PRD 02 D2-6, D2-27 | Browser |
| TC-05 | Quick picks | QA entries today, yesterday, 7 and 8 days ago | 1. Press each quick pick | «النهاردة»: today. «امبارح»: yesterday. «آخر 24 ساعة»: today and yesterday. «آخر 7 أيام»: today to 7 days ago, not 8. «عرض الأقدم» is hidden while a date is chosen and returns after «مسح التاريخ» | PRD 02 D2-46, D2-47 | Browser |
| TC-06 | One day and a range, date alone | Same data | 1. Choose one day in both fields<br>2. Then a range; type nothing else | Only entries of that day or range | PRD 02 D2-28 | Browser |
| TC-07 | Name, mobile and status together | Same data | 1. Filter by name<br>2. Add the mobile<br>3. Add «تمت الطباعة» | Entries of all days, with and without a photo number, are found under «كل النتائج», without «عرض الأقدم»; each filter narrows the results | PRD 02 D2-5, D2-11, D2-21, D2-27 | Browser |
| TC-08 | No results | No entry with this number | 1. Search `99999` | «لا توجد نتائج» only; no button to create an entry | PRD 02 D2-29 | Browser |
| TC-09 | Sort | Several results | 1. «الأقدم أولاً»<br>2. Change a filter<br>3. Open the screen again | Kept while filtering; opening again starts newest first | PRD 02 D2-45 | Browser |
| TC-10 | Mark printed from a result | A complete, not-printed entry | 1. «تمت الطباعة»<br>2. Then set it back | The badge changes both ways | PRD 02 D2-9, D2-32 | Browser |
| TC-11 | Several photos from a result | A complete, not-printed QA entry with 3 photos | 1. «تمت الطباعة»<br>2. Untick two photos<br>3. «حفظ»<br>4. Filter by «لم تُطبع»<br>5. Then by «تمت الطباعة» | The same photo dialog as the ready list; the result shows «طُبع 1 من 3» and is found under «لم تُطبع» only | PRD 02 D2-11, D2-53; DS-39 | Browser |
| TC-12 | Incomplete entry | An entry missing a photo number, none printed | 1. Find it by name | It shows it is waiting and offers no print control | PRD 02 D2-42 | Browser |
| TC-13 | Results update live | Two staff screens on the same results | 1. On A mark an entry printed | On B its badge changes without a reload | TDR-018 | Two browsers |
| TC-14 | What each role sees | Staff, then owner | 1. Open the same result | Both see the mobile and never who entered the data; only the owner sees the «السجل» link | PRD 02 D2-8, D2-30; PRD 03 D3-23, D3-36 | Browser |
| TC-15 | Access | "عميل" | 1. Type `/search` | Back to the customer form | PRD 02 D2-30; PRD 03 D3-8; TDR-010 | Browser |
| TC-16 | Incomplete entry with printed photos | A QA entry with 2 printed photos, raised to 3 photos by the owner | 1. Find it by name<br>2. «رجوع لـ «لم تُطبع»»<br>3. Untick one photo<br>4. «حفظ» | Only setting back is offered; only the printed photos are ticked and no other can be; that photo is «لم تُطبع» again | PRD 02 D2-42 | Browser |
| TC-17 | Number with its prefix, file name | An older entry IMG_0045 | 1. «عرض الأقدم»<br>2. Type `IMG_0045`<br>3. Then `img_0045.JPG` | Both find it; the results stay from all days | PRD 02 D2-57 | Browser |
| TC-18 | Waiting filter | Entries today: complete not printed, printed, missing a number, missing a number with one photo printed | 1. Choose each status | «لم تُطبع»: the first only. «تمت الطباعة»: the second. «في انتظار رقم الصورة»: the last two | PRD 02 D2-11, D2-57 | Browser |
| TC-19 | More than 50 | 60 QA entries in one day | 1. Choose that day<br>2. «عرض المزيد» | 50 results and «60 نتيجة»; then all 60 and the button is gone | PRD 02 D2-57 | Browser |
| TC-20 | Date fields | Staff; first without a quick pick, then with «امبارح» chosen | 1. «يوم أو فترة…»<br>2. Fill «من» only<br>3. Fill «إلى» with an earlier day (in the address) | Empty fields and unchanged results, also those of the quick pick; from that day until today; then the wrong-range line and both dates left out | PRD 02 D2-57; PRD 03 D3-54 | Browser |
| TC-21 | Name without its hamza | An entry named «أحمد» | 1. Search «احمد» | It is found, and copying gives «أحمد» | PRD 02 D2-57 | Browser |
| TC-22 | Copy fails | Clipboard permission blocked in the browser | 1. «نسخ» | «النص ما اتنسخش، حاول تاني», and the field's text is selected | PRD 02 D2-57 | Browser |
| TC-23 | Role without the mobile | A role with "Search and copy" and not "See customer mobile" | 1. Open search<br>2. Look at a result and the filters | No mobile box and no mobile filter | PRD 02 D2-57 | Browser |
| TC-24 | A name or a mobile, all days | Entries today and 10 days ago with one name; the older one has its own mobile | 1. Type the name<br>2. Clear it, type the mobile<br>3. Add «النهاردة»<br>4. Clear everything | Both, under «كل النتائج» without «عرض الأقدم»; the older one; nothing, under «النتائج في الفترة المختارة»; then «نتائج النهاردة» with the button | PRD 02 D2-21, D2-27, D2-47 | Browser |
| TC-25 | The same search after coming back | A search with a number, a status, the sort and «عرض الأقدم» | 1. Open another screen, then the browser's Back<br>2. «تعديل» on a result, then «رجوع» | The same search and results both times | PRD 02 D2-45, D2-59 | Browser |
| TC-26 | Wrong values | Staff | 1. «إلى» alone<br>2. Type tomorrow in a date field<br>3. Open `/search?from=` with tomorrow's date<br>4. Open `/search?status=abc`<br>5. Type «٤٥» in the number | Everything up to that day; not accepted; left out, twice, with «فيه فلتر مش صحيح، اتشال من البحث.»; «لا توجد نتائج» | PRD 02 D2-57; PRD 03 D3-54 | Browser |
| TC-27 | Midnight | Search open on today and on a quick pick | 1. The day changes in Cairo | Both move to the new day; a day chosen by date stays | PRD 02 D2-57 | Automated test (T-013) |
| TC-28 | A change refused or failed | Two staff; A cut off from live updates | 1. B marks an entry printed, then A does<br>2. A marks another with the network off | The warning and the latest data; then the error, and nothing is saved | PRD 02 D2-55 | Two browsers |
| TC-29 | A result leaves its filter | «لم تُطبع» chosen | 1. «تمت الطباعة» on a result | It leaves the results at once | PRD 02 D2-57 | Browser |
| TC-30 | The other live events | Search open on A | 1. A new entry on the tablet<br>2. Its number added on B<br>3. The owner corrects its name | A shows each change without a reload | TDR-018 | Two browsers |
| TC-31 | «تعديل» in a result | Staff: an entry 3 minutes old, one 11 minutes old, one 15 minutes old with an own number 3 minutes old; then the owner | 1. Look at each result | «تعديل»; «التعديل لصاحب الاستوديو»; «تعديل»; the owner always has «تعديل» | PRD 02 D2-4, D2-59 | Browser |
| TC-32 | The super admin, and a change without its permission | Super admin; a role without "Mark printed" | 1. The super admin searches and marks an entry printed<br>2. The role looks at a result; the change is sent without the button | It works, with «السجل»; no print control, and the server refuses | PRD 02 D2-57; PRD 03 permission table | Browser; the refusal by automated test (T-025) |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | نتائج النهاردة — كما يراها الموظف | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-02 | بحث برقم الصورة — «0479» يلاقي IMG_0479 | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-03 | بعد نسخ الاسم | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-04 | فترة من – إلى | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-05 | عرض الأقدم — أكتر من 50 نتيجة: زرار «عرض المزيد» تحت القائمة | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-06 | مفيش نتائج | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-07 | كما يراها صاحب الاستوديو — التعديل و«السجل» في أي وقت | T-013 · البحث والنسخ | owner | Arabic, light, PC |
| DC-08 | نتيجة طُبع منها 1 من 3 — بتظهر مع فلتر «لم تُطبع» (the frame itself has «الكل») | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-09 | الوضع الداكن | T-013 · البحث والنسخ | staff | Arabic, dark, PC |
| DC-10 | English (LTR) | T-013 · البحث والنسخ | staff | English, light, PC |
| DC-11 | عرض الموبايل | T-013 · البحث والنسخ | staff | Arabic, light, phone |
| DC-12 | البحث — تغيير الحالة من النتيجة | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos), T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-13 | البحث — عميل عنده أكتر من صورة — نفس الـ modal من النتيجة | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos), T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-14 | البحث — عميل ناقصه رقم صورة — «رجوع لـ لم تُطبع» بس، والمطبوع بس متعلّم عليه | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos), T-025 · حالة الطباعة | staff | Arabic, light, PC |
| DC-15 | فلتر «في انتظار رقم الصورة» — اللي لسه ناقصه رقم صورة. مش بيظهر مع «لم تُطبع» | T-013 · البحث والنسخ | staff | Arabic, light, PC |
| DC-16 | بحث بالاسم — النهاردة وامبارح مع بعض، ومفيش «عرض الأقدم» | T-055 · البحث بالاسم أو الموبايل في كل الأيام | staff | Arabic, light, PC |
| DC-17 | بحث بالموبايل — عميل من 14 يوم بيظهر على طول | T-055 · البحث بالاسم أو الموبايل في كل الأيام | staff | Arabic, light, PC |
| DC-18 | الاسم مع رقم الصورة | T-055 · البحث بالاسم أو الموبايل في كل الأيام | staff | Arabic, light, PC |
| DC-19 | الاسم مع تاريخ | T-055 · البحث بالاسم أو الموبايل في كل الأيام | staff | Arabic, light, PC |
| DC-20 | مفيش نتائج — «عرض الأقدم» مش بيظهر | T-055 · البحث بالاسم أو الموبايل في كل الأيام | staff | Arabic, light, PC |
| DC-21 | الوضع الداكن | [T-055 board](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T055), screens by task | staff | Arabic, dark, PC |
| DC-22 | English (LTR) | [T-055 board](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T055), screens by task | staff | English, light, PC |
| DC-23 | عرض الموبايل | [T-055 board](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T055), screens by task | staff | Arabic, light, phone |

## Not covered here

- Editing the entry found: [WF-06](WF-06-fix-customer-data-or-photo-number.md).
- The history opened from a result: [WF-08](WF-08-trace-an-action-in-the-history.md).

## Open questions

None.
