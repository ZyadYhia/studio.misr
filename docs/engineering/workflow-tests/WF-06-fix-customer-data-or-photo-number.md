# WF-06 — Fix a customer's data or photo number

**تعديل بيانات العميل وتصحيح رقم الصورة**

| | |
|---|---|
| Category | Search and editing (البحث والتعديل) |
| Workflow board | [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow |
| Who | staff, studio owner, super admin |
| Starts when | Someone notices a mistake in a saved entry. |
| Ends when | The entry is right on every screen, and the old and new values are in the history. |
| References | PRD 01 D1-8, D1-10 – D1-15, D1-32 – D1-38; PRD 02 D2-4, D2-10, D2-24, D2-35 – D2-37, D2-42 – D2-45, D2-50, D2-53, D2-54 h, D2-59; PRD 03 D3-4 – D3-7, D3-23, D3-36, D3-51; TDR-011; TDR-018; architecture.md §5; schema.md; design-system.md DS-22, DS-23, DS-29, DS-30, DS-44 |

## Goal

A mistake in a saved entry is corrected by staff within 10 minutes, or by the owner at any time, and no one's saved change is overwritten by someone else's save. What was being typed when someone else saves is dropped, with a warning (PRD 02 D2-59 e).

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The shared form, banner and confirmation | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | The waiting list the entry can return to | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | The ready list it leaves | Done |
| [T-013](../tasks/T-013-search-and-copy.md) | Finding the entry | Done |
| [T-014](../tasks/T-014-editing-entries.md) | Editing and correcting | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-025](../tasks/T-025-print-status.md) | Print status on the edit screen | Done |
| [T-036](../tasks/T-036-print-status-per-photo-in-the-database.md) | The status of each photo in the database | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The review dialog's place and shade (DC-02) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the check banner and the alerts on the edit screen | Done |
| [T-044](../tasks/T-044-staff-form-banner-size-and-prefix-border.md) | The size of the check banner's text on the edit screen | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error, the prefix list's arrow and the app shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button | Done |
| [T-051](../tasks/T-051-fresh-data-after-back-or-forward.md) | Fresh data after the browser's Back or Forward (TC-25) | Done |
| [T-058](../tasks/T-058-search-marked-in-the-menu-on-the-edit-screen.md) | «البحث» marked in the menu on the edit screen (DC-01 – DC-09, DC-11 – DC-14) | Done |
| [T-059](../tasks/T-059-breadcrumb-arrow-points-to-the-next-part.md) | The arrow in the header (DC-01 – DC-14) | Done |
| [T-060](../tasks/T-060-review-dialog-values-start-together.md) | Where the values start in the review dialog (DC-02) | Done |
| [T-061](../tasks/T-061-fields-fill-the-row-without-the-mobile.md) | The fields' widths without the mobile (TC-24) | Done |
| [T-062](../tasks/T-062-print-control-for-a-number-just-typed.md) | The print control of a number just typed (TC-29, TC-30) | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Staff | Finds the entry in search or in the waiting list and presses «تعديل» | The edit screen with the time left |
| 2 | Staff | Corrects the data, «حفظ», reads the dialog, «تأكيد» | «تم حفظ التعديلات» |
| 3 | Staff | After 10 minutes: can't edit the data, only a number they added less than 10 minutes ago; tells the owner | The screen says editing is for the owner, and which number is still open |
| 4 | Owner | Edits any field, photo number, number of photos or print status, at any time | Saved and shown on every open screen |
| 5 | Owner | Opens the entry's history | Old and new values, who and when |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Any staff member can edit an entry's data within 10 minutes of saving, and not after | PRD 01 D1-8; PRD 02 D2-10 | TC-01, TC-02, TC-03, TC-04 |
| AC-2 | Staff correct only a photo number they added, within 10 minutes of adding it | PRD 02 D2-4; PRD 03 D3-5 | TC-04, TC-05, TC-06, TC-17 |
| AC-3 | Owner and super admin edit everything at any time | PRD 02 D2-35 | TC-07, TC-12 |
| AC-4 | Saving goes through the same rules, banner and confirmation as a new entry | PRD 01 D1-36, D1-38 | TC-01, TC-08, TC-23 |
| AC-5 | When two people edit the same entry, the second save is refused and nothing is lost silently | PRD 02 D2-37, D2-59 | TC-09, TC-16, TC-19, TC-25 |
| AC-6 | The number of photos never goes below the numbers added; raising it sends a complete entry back to waiting | PRD 02 D2-44 | TC-10, TC-11, TC-13 |
| AC-7 | Every edit is in the history; no entry or photo number can be removed | PRD 02 D2-36, D2-43; PRD 03 D3-7 | TC-14, TC-15 |
| AC-8 | The owner changes the print status of each photo on its own | PRD 02 D2-35, D2-53 | TC-11, TC-12, TC-29, TC-30 |
| AC-9 | «تعديل» is offered only where something can be changed, and leaving with unsaved changes asks first | PRD 02 D2-59 | TC-02, TC-17, TC-18, TC-20, TC-26, TC-28 |
| AC-10 | Photo numbers on the edit screen: a missing one can be added, a saved one can't be emptied, a removed prefix stays only for its own number, and the duplicate warning shows only under a changed one | PRD 02 D2-43, D2-50, D2-59 | TC-21, TC-22, TC-27 |
| AC-11 | Each part of the screen follows its own permission | PRD 02 D2-59 | TC-24 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Staff edit in time | Staff; an entry just saved on the tablet | 1. Search<br>2. «تعديل»<br>3. Correct the name<br>4. «حفظ»<br>5. «تأكيد» | The banner shows; the dialog shows the new data; «تم حفظ التعديلات»; search shows the new name | PRD 01 D1-8, D1-36 | Browser |
| TC-02 | Staff after 10 minutes | Staff; a QA entry saved 11 minutes ago | 1. Look at the result<br>2. Open its edit address | Editing isn't offered; the edit screen says it is for the studio owner now, and nothing can be saved | PRD 02 D2-10 | Browser |
| TC-03 | Time runs out on the open screen | Staff; a QA entry saved 9 minutes ago | 1. Open the edit screen<br>2. Wait past 10 minutes<br>3. Save | «فاضل … دقايق» becomes «الوقت خلص» and the fields stay open until the save; it is refused with the sentence that editing is for the studio owner now, the fields are locked, and the entry is unchanged | PRD 02 D2-10, D2-59 c, j | Browser |
| TC-04 | The 10-minute limits exactly | None | 1. Run T-014's tests for 9:59 and 10:01 | They pass | T-014 AC 1, 2 | Automated test |
| TC-05 | Correct my own number | Staff who just added a number | 1. Edit<br>2. Change the number<br>3. Save | The new full number is saved and found by search; the old one isn't found | PRD 02 D2-4 | Browser |
| TC-06 | Correct a colleague's number | Another staff account, number added by the first | 1. Open the edit screen | The number can't be changed | PRD 03 D3-5 | Browser |
| TC-07 | Owner edits an old entry | Owner; a QA entry from last week with all its photo numbers | 1. Change name, extra info, mobile, a photo number and the print status<br>2. Save | All saved | PRD 02 D2-35 | Browser |
| TC-08 | Same rules as entry | Staff, edit screen | 1. Try an English name<br>2. Arabic digits in the mobile<br>3. Fix both, «حفظ»<br>4. «رجوع للتعديل» | The same messages as the form; going back saves nothing and keeps the changes | PRD 01 D1-34, D1-36 | Browser |
| TC-09 | Two people, one entry | Owner and staff on the same edit screen; staff cut off from live updates | 1. Owner saves<br>2. Staff save<br>3. Staff type their change again and save | The first staff save is refused: «البيانات اتغيّرت» and the owner's version shows; saving again works | PRD 02 D2-37 | Two browsers |
| TC-10 | Raise the number of photos | Owner; a complete entry in the ready list | 1. Set 2 photos instead of 1<br>2. Save<br>3. Open both lists | It left «جاهز للطباعة» and is in «في انتظار رقم الصورة» as 1 of 2 | PRD 02 D2-44 | Browser |
| TC-11 | Raise it after printing | Owner; a printed QA entry with 2 photos | 1. Set 3 photos<br>2. Save<br>3. Find it in search<br>4. Add the third number | It waits for a photo number and is not printed; after the third number it is ready with «طُبع 2 من 3» | PRD 02 D2-42, D2-44, D2-53 | Browser |
| TC-12 | Status of one photo | Owner; a QA entry with 3 photos and its 3 photo numbers | 1. On the edit screen set the first photo to «تمت الطباعة»<br>2. Save<br>3. Correct its number<br>4. Save | One control per photo number; the entry shows «طُبع 1 من 3»; the corrected number stays printed | PRD 02 D2-35, D2-53; schema.md | Browser |
| TC-13 | Lower the number of photos too far | Owner; an entry with 2 numbers added | 1. Try to set 1 | The minus button is off at 2, and the line beside it says the number can't be lower than the photo numbers added (2) | PRD 02 D2-44 | Browser |
| TC-14 | Nothing can be removed | Owner, then super admin | 1. Look for a way to delete the entry or a photo number | There is none | PRD 02 D2-43; PRD 03 D3-7 | Browser |
| TC-15 | History | Owner, after TC-01 and TC-05 | 1. Open the entry's history | A «تعديل بيانات» row and a «تصحيح رقم صورة» row with old value, new value, who and when | PRD 02 D2-36; PRD 03 D3-51 | Browser |
| TC-16 | A number added while editing | Owner on the edit screen of an entry missing a photo number, cut off from live updates; staff on the waiting list | 1. Staff add the number<br>2. Owner saves<br>3. Owner types the change again and saves | The first owner save is refused: «البيانات اتغيّرت» and the added number shows; saving again works | PRD 02 D2-37 | Two browsers |
| TC-17 | My number after the entry's time | Two staff; an entry saved over 10 minutes ago with one number by each, both just added | 1. First staff member searches and presses «تعديل»<br>2. Corrects their number<br>3. Saves | Only their own number is open, with the time left; it is saved | PRD 02 D2-4, D2-59 | Browser |
| TC-18 | From the waiting list | Staff, then owner; one new and one old entry waiting | 1. Look at the rows<br>2. «تعديل» on the new one<br>3. «رجوع» | Staff see «تعديل» on the new entry only, the owner on every row; back returns to the waiting list; the ready list has no «تعديل» | PRD 02 D2-59 | Browser |
| TC-19 | A change while I type | Owner and staff on the same edit screen, both live | 1. Staff type a new name, don't save<br>2. Owner saves another change | The staff screen shows «البيانات اتغيّرت» and the owner's version at once; what was typed is gone | PRD 02 D2-59 | Two browsers |
| TC-20 | Leaving with unsaved changes | Staff, edit screen | 1. Look at «حفظ»<br>2. Change the name<br>3. «رجوع»<br>4. «كمّل تعديل»<br>5. «رجوع»<br>6. «ارجع من غير حفظ» | «حفظ» is off, then on; the question shows; the changes are kept, then dropped; nothing is saved | PRD 02 D2-59 | Browser |
| TC-21 | Add and empty a number | Owner; a QA entry with 1 of 2 numbers | 1. Empty the saved number, «حفظ»<br>2. Put it back, add the second number used today by another entry<br>3. Save | «اكتب الرقم الصح، الرقم مبيتشالش» and no save; the duplicate warning shows only under the second; after saving the entry is in the ready list | PRD 02 D2-43, D2-50, D2-59 | Browser |
| TC-22 | A removed prefix | Owner; a QA entry with 2 numbers, the first with a prefix removed since | 1. Open both prefix lists<br>2. Correct the first number and keep its prefix<br>3. Save | Only the first list has the removed prefix; the save works | PRD 02 D2-24, D2-59 | Browser |
| TC-23 | The save fails | Staff, edit screen, server unreachable | 1. Change the name<br>2. «حفظ», «تأكيد» | «البيانات متحفظتش، حاول تاني»; what was typed stays | PRD 01 D1-38 | Browser |
| TC-24 | Missing permissions | A QA role that edits data at any time, without "See customer mobile" and "Mark printed" | 1. Open the edit screen<br>2. Change the name, save<br>3. Owner opens the entry | No mobile field and no print status, and the other fields fill the row; the saved mobile is unchanged | PRD 02 D2-59; design-system.md DS-44 | Browser |
| TC-25 | Back to the edit screen after a change | Staff on the edit screen of an entry; the owner | 1. Staff open another page from the menu<br>2. The owner saves a change to the entry<br>3. Staff press the browser's Back button<br>4. The same once more with Forward | «البيانات اتغيّرت» and the owner's version show, without a refresh | PRD 02 D2-59 e; TDR-018; T-051 | Two browsers |
| TC-26 | Leaving another way with unsaved changes | Staff, edit screen | 1. Change the name<br>2. Open another page from the menu<br>3. The same with the link above the title, the browser's Back button and a refresh | No question; the changes are dropped and nothing is saved | PRD 02 D2-59 h | Browser |
| TC-27 | A prefix deleted while it is chosen | Owner on the edit screen; a QA prefix, in a second browser | 1. Choose the QA prefix for a number, don't save<br>2. Delete it in the settings<br>3. «حفظ»<br>4. Choose another prefix and save | The field goes back to no prefix and the typed number stays; «اختار البادئة» and no save; then it is saved | PRD 02 D2-59 g, D2-54 h | Two browsers |
| TC-28 | Back to the same waiting list | Staff; entries waiting | 1. Choose «الأقدم أولاً» and search for a name<br>2. «تعديل»<br>3. «رجوع» | The list has the same sort and the same search | PRD 02 D2-59 a, D2-45 | Browser |
| TC-29 | The last number and the print status together | Owner; a QA entry with 1 of 2 numbers | 1. Look at the badge beside the title and the print control<br>2. Type the second number<br>3. Set both photos to «تمت الطباعة»<br>4. Save | The badge says «لم تُطبع» and the control is closed; once the number is typed each of the two photos has its own control, open; one save stores the number and both photos printed | PRD 02 D2-42, D2-59 n | Browser |
| TC-30 | The only number and the print status together | Owner; a QA entry with 0 of 1 numbers | 1. Look for the print control<br>2. Type the number<br>3. «تمت الطباعة»<br>4. Empty the number, then type it again<br>5. «تمت الطباعة», save | No control before the number is typed, and one after it; emptying the number drops the control and its choice; one save stores the number and «تمت الطباعة» | PRD 02 D2-42; design-system.md DS-44 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data. DC-11 and DC-12 are on the [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) board.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | تعديل خلال الـ 10 دقايق — موظف | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-02 | «راجع البيانات» — قبل الحفظ | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-03 | الوقت خلص — الموظف ما يقدرش يعدّل | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-04 | حد تاني عدّل في نفس الوقت | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-05 | بعد الحفظ | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-06 | صاحب الاستوديو — في أي وقت + حالة الطباعة | T-014 · تعديل البيانات وتصحيح رقم الصورة | owner | Arabic, light, PC |
| DC-07 | شاشة التعديل — أكتر من صورة — حالة لكل رقم صورة | T-014 · تعديل البيانات وتصحيح رقم الصورة | owner | Arabic, light, PC |
| DC-08 | الوضع الداكن | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, dark, PC |
| DC-09 | English (LTR) | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | English, light, PC |
| DC-10 | عرض الموبايل | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, phone |
| DC-11 | شاشة التعديل — صاحب الاستوديو يختار الحالة | T-025 · حالة الطباعة | owner | Arabic, light, PC |
| DC-12 | شاشة التعديل — أكتر من صورة — حالة لكل رقم صورة | T-025 · حالة الطباعة | owner | Arabic, light, PC |
| DC-13 | رقم الصورة بس مفتوح — وقت البيانات خلص، والموظف لسه ضايف الرقم. الرقم الجديد متكرر النهاردة | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-14 | «رجوع» وفيه تغييرات متحفظتش — بيسأل الأول | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-15 | «تعديل» من قائمة الانتظار — الموظف: خلال 10 دقايق. صاحب الاستوديو: كل الصفوف | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |
| DC-16 | «تعديل» من البحث — الصف التاني: وقت البيانات خلص والموظف لسه ضايف الرقم | T-014 · تعديل البيانات وتصحيح رقم الصورة | staff | Arabic, light, PC |

## Not covered here

- The history screen itself: [WF-08](WF-08-trace-an-action-in-the-history.md).

## Open questions

None.
