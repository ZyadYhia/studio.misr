# WF-03 — Add photo numbers from the waiting list

**إضافة أرقام الصور من «في انتظار رقم الصورة»**

| | |
|---|---|
| Category | Photo numbers and printing (أرقام الصور والطباعة) |
| Workflow board | [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow |
| Who | "عميل" (saves the entry); staff, studio owner, super admin |
| Starts when | A customer saved an entry without a photo number. |
| Ends when | The entry has all its photo numbers and is in today's «جاهز للطباعة». |
| References | PRD 01 D1-27, D1-38; PRD 02 D2-1 – D2-3, D2-12 – D2-16, D2-19, D2-22 – D2-26, D2-39, D2-41, D2-45, D2-49, D2-50, D2-54, D2-56, D2-57, D2-59; PRD 03 D3-8, D3-24, D3-41, D3-45, D3-51, D3-53; TDR-010, TDR-018; design-system.md DS-24, DS-30, DS-40, DS-48 |

## Goal

After the shoot, staff find the right customer in the waiting list and add the camera's photo numbers, so the entry becomes ready for printing.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | Colours, languages, right-to-left, dark | Done |
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | Prefixes | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The entries that wait | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | The waiting list and adding numbers | Done |
| [T-012](../tasks/T-012-ready-for-printing-list.md) | The ready list the entry moves to | Done |
| [T-013](../tasks/T-013-search-and-copy.md) | Finding the customer by the new number in search | Done |
| [T-014](../tasks/T-014-editing-entries.md) | «تعديل» on the rows, and the corrected name on the list | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu, access, landing page | Done |
| [T-025](../tasks/T-025-print-status.md) | The print status an entry has when it reaches the ready list | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | The sidebar, header and live indicator around the list | Done |
| [T-034](../tasks/T-034-match-tables-fields-and-badges-to-designs.md) | The look of the list's table, fields and badges, and of the prefixes page | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The add photo number dialog's place and shade (DC-02 – DC-04) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the duplicate warning | Done |
| [T-044](../tasks/T-044-staff-form-banner-size-and-prefix-border.md) | With no prefix chosen only the number has a red border | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error, the prefix list's arrow and the app shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button and the colour of «البادئة» | Done |
| [T-047](../tasks/T-047-hide-mobile-on-the-waiting-list.md) | No mobile on the list for a role without "See customer mobile" | Done |
| [T-048](../tasks/T-048-history-row-with-the-same-photo-number-twice.md) | The history row of an entry with the same number twice | Done |
| [T-050](../tasks/T-050-a-late-live-answer-never-replaces-newer-data.md) | The list stays right when a live update's answer arrives late | Done |
| [T-051](../tasks/T-051-fresh-data-after-back-or-forward.md) | The list is up to date after the browser's Back or Forward button | Done |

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
| AC-1 | A new entry appears on open waiting lists without a reload, and stays there | TDR-018; PRD 02 D2-13 | TC-01, TC-17, TC-19, TC-20, TC-27, TC-32, TC-33 |
| AC-2 | The list holds every entry missing a photo number, from all days, newest first | PRD 02 D2-12, D2-13, D2-45 | TC-04, TC-07, TC-21, TC-23 |
| AC-3 | Staff can tell customers apart by name, time and last 4 mobile digits, and find them by name or mobile | PRD 02 D2-2, D2-12, D2-57 | TC-01, TC-05, TC-06, TC-14, TC-22 |
| AC-4 | The number is saved exactly as typed with the chosen prefix | PRD 02 D2-16, D2-22, D2-23 | TC-02, TC-09, TC-13, TC-24, TC-25 |
| AC-5 | An entry leaves the list only when all its numbers are added, and is then in the ready list of that day | PRD 02 D2-15, D2-41 | TC-02, TC-03, TC-04, TC-10, TC-11, TC-18, TC-19, TC-28, TC-29, TC-31, TC-32 |
| AC-6 | A number used today warns and never blocks | PRD 02 D2-3, D2-50 | TC-08, TC-16 |
| AC-7 | "عميل" can't open the list | PRD 03 D3-8; TDR-010 | TC-12, TC-33 |
| AC-8 | Without "See customer mobile" the list shows no mobile and doesn't search by it | PRD 02 D2-54 g | TC-15 |
| AC-9 | Everyone with "Add photo number" can add one: staff, studio owner, super admin | PRD 03 (permission table) | TC-02, TC-26 |
| AC-10 | «تعديل» shows on a row only to who can change the entry now | PRD 02 D2-59 | TC-30 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | From the tablet to the list, live | Tablet and staff list open | 1. Save an entry on the tablet | It appears at the top of the staff list without a reload, with name, time and last 4 digits | PRD 02 D2-12; TDR-018 | Two browsers |
| TC-02 | One photo to ready | Staff, a waiting QA entry | 1. «إضافة رقم الصورة»<br>2. Type `0045`<br>3. «حفظ»<br>4. Open «جاهز للطباعة» | The dialog opens on the default prefix; the toast says it moved; the entry leaves this list and is in today's ready list as prefix + `0045` | PRD 02 D2-15, D2-16, D2-26, D2-41 | Browser |
| TC-03 | Three photos, one at a time | Staff, a QA entry with 3 photos | 1. Add one number<br>2. Reload<br>3. Add the last two | After the first: «تم الحفظ — متبقي 2 رقم» and «1 من 3» on the row, still in the list; after the last it moves | PRD 02 D2-14, D2-15; Waiting design | Browser |
| TC-04 | Saved yesterday, numbered today | Staff, a QA entry saved yesterday | 1. Find it<br>2. Add its number<br>3. Open the ready list | It was still waiting, with «امبارح»; it is now under today, not yesterday, with «امبارح» under its time | PRD 02 D2-13, D2-41, D2-54, D2-56 | Browser |
| TC-05 | Same name, different mobiles | Staff, two QA entries with one name | 1. Look at both rows<br>2. Search by the last 4 digits | The digits tell them apart; the search leaves one | PRD 02 D2-2, D2-12 | Browser |
| TC-06 | Search with no result | Staff | 1. Search a name that doesn't exist | «مفيش نتائج» with its hint | Waiting design | Browser |
| TC-07 | Sort | Staff, several entries | 1. Choose «الأقدم أولاً»<br>2. Search<br>3. Open the screen again from the menu<br>4. Choose «الأقدم أولاً» again, open another page, press the browser's Back button | The order changes and is kept while searching; opening again starts newest first; after Back it is still «الأقدم أولاً» | PRD 02 D2-45 | Browser |
| TC-08 | Number used today | Staff | 1. Type a prefix + number already saved today<br>2. «حفظ» | The warning shows before saving; the save works | PRD 02 D2-3, D2-50 | Browser |
| TC-09 | Prefix rules | Staff | 1. Try to type a prefix by hand<br>2. Pick another prefix<br>3. Type Arabic digits | The prefix is chosen from the list only; Arabic digits are refused with «اكتب الأرقام بالإنجليزي (0–9)» | PRD 02 D2-22, D2-23, D2-49 | Browser |
| TC-10 | Cancel | Staff, dialog open with a number | 1. «إلغاء» | Nothing is saved; the entry still waits | Waiting design | Browser |
| TC-11 | Two staff, same entry | Two staff lists open | 1. On A add the number | On B the entry leaves the list without a reload | TDR-018 | Two browsers |
| TC-12 | Access | "عميل" | 1. Type `/entries/waiting` | Back to the customer form | PRD 03 D3-8; TDR-010 | Browser |
| TC-13 | History | Owner | 1. Open «سجل النشاط» after TC-02 | A «إضافة رقم صورة» row with who, when and the full number | PRD 03 D3-24, D3-51 | Browser |
| TC-14 | Name without its hamza (built by T-013) | A waiting entry named «أحمد» | 1. Search «احمد» | It is found | PRD 02 D2-57 | Browser |
| TC-15 | Role without the mobile | A QA role with "Add photo number" and not "See customer mobile"; a waiting QA entry with a mobile | 1. Open the list<br>2. Open the add dialog<br>3. Search the last 4 digits<br>4. Search the name | No mobile column and no digits in the dialog; «بحث بالاسم»; the digits find nobody, «جرّب اسم تاني.»; the name is found | PRD 02 D2-54 g | Browser |
| TC-16 | Same number twice in one entry | Staff, a QA entry with 2 photos; the development server running; owner | 1. Save the same number in both fields<br>2. Owner opens «سجل النشاط» | The save works; the row shows the number twice; no error in the console | PRD 02 D2-3, D2-50; T-048 | Browser |
| TC-17 | Two customers close together, the first update's answer late | Staff A's list open, with the answer to its first live reload held back for 4 seconds; a second person | 1. The second person saves an entry<br>2. While A's answer is held, they save another | The second one may be missing while the answer is held. Both entries are on A's list after it arrives, by one more reload, and both stay | TDR-018; PRD 02 D2-13 | Two browsers |
| TC-18 | A number saved while an older update's answer is late | Staff A, the add dialog open on a QA entry missing one number; a second person | 1. The second person saves an entry; A's answer is held back for 4 seconds<br>2. While it is held, A saves the last number | The entry leaves A's list and doesn't come back; the new entry shows | TDR-018; PRD 02 D2-15 | Two browsers |
| TC-19 | Back to the list after changes | Staff A's list open; two QA entries missing one number, one for each button; a second person | 1. A opens another page from the menu<br>2. The second person saves a new entry and adds the last number of the first one<br>3. A presses the browser's Back button<br>4. The same once more with the other entry, coming to the list with Forward | The new entry shows and the one with its number is gone, without a refresh or another live update | TDR-018; PRD 02 D2-13, D2-15; T-051 | Two browsers |
| TC-20 | Three people save at once | Staff list open; three people on the customer form | 1. All three save at the same moment, several times | Every new customer is on the list, without a reload | TDR-018; PRD 02 D2-13 | Two browsers |
| TC-21 | Nobody waiting | Staff; no entry waiting | 1. Open the list | «مفيش حد في انتظار رقم الصورة» with «أي عميل جديد هيظهر هنا على طول.», not «مفيش نتائج» | PRD 02 D2-54 c | Browser |
| TC-22 | What a row shows | Staff; waiting QA entries: with both extra infos, with extra info 2 only, with none and no mobile; saved yesterday, and in an earlier year | 1. Look at the rows | Extra info 1, else extra info 2, else «بدون معلومات إضافية»; «—» without a mobile; the time right above «النهاردة», «امبارح», or the weekday and date, with the year for an earlier year | PRD 02 D2-54 a, b, j | Browser |
| TC-23 | Midnight on the open list | Staff list open with an entry of today | 1. Let Cairo midnight pass (move one browser's clock) | «النهاردة» becomes «امبارح» by itself | PRD 02 D2-54 i | Browser |
| TC-24 | No default prefix | The default prefix deleted (write it down first, and put it back after) | 1. Open the add dialog<br>2. Type a number<br>3. Pick a prefix, «حفظ» | It opens with «البادئة»; «اختار البادئة» and no save, with only the number in red; after picking, it saves | PRD 02 D2-39, D2-49; DS-30 | Browser |
| TC-25 | Prefixes change meanwhile | Staff, the add dialog open; the owner on the prefixes page | 1. The owner adds a prefix<br>2. Staff save a number with it<br>3. Staff choose it again for another entry, and the owner deletes it<br>4. Look for the first entry in the ready list and in search<br>5. Staff open another page, the owner adds a prefix, staff press Back and open the dialog | The new prefix is in the open dialog by itself; after the delete the field asks with «اختار البادئة», the number stays and nothing is saved; the saved number keeps its prefix; after Back the new prefix is there | PRD 02 D2-24, D2-54 h; TDR-018 | Two browsers |
| TC-26 | Owner and super admin | Owner, then super admin; two waiting QA entries | 1. Each adds a number | Saved, as for staff | PRD 03 (permission table) | Browser |
| TC-27 | The menu loads nothing before the click | Staff on «البحث»; a second person | 1. Move the mouse over «في انتظار رقم الصورة», then over the logo<br>2. The second person saves an entry<br>3. Click «في انتظار رقم الصورة» | No request before the click; the new entry is on the list | TDR-018; T-050 | Two browsers |
| TC-28 | Two staff adding to one entry | Two staff, the dialog open on the same entry | 1. Both save numbers that fit together<br>2. On an entry missing one number, both save one | First: all saved. Second: the later one is refused with «حد تاني ضاف أرقام للعميل ده. راجع الأرقام وحاول تاني.», the dialog shows the latest numbers, and nothing of theirs is saved | PRD 02 D2-54 e | Two browsers |
| TC-29 | «حفظ» and a failed save | Staff, the dialog open | 1. Look at «حفظ»<br>2. Type a number, cut the network, «حفظ»<br>3. Bring it back, «حفظ» | «حفظ» is off until a number is typed; «البيانات متحفظتش، حاول تاني» and the number stays; then it is saved once | PRD 02 D2-54 d, f | Browser |
| TC-30 | «تعديل» on the rows | Staff, then owner; one entry saved just now, one over 10 minutes ago, one about to pass 10 minutes | 1. Look at the rows<br>2. Wait for the third one<br>3. Staff add one of several numbers to the old entry<br>4. Correct the name of the new one, then press the browser's Back button | Staff see it on the new entry only, the owner on every row; it goes by itself at 10 minutes; after step 3 it shows to who added the number, not to a colleague; after Back the list shows the corrected name | PRD 02 D2-59 a, b; TDR-018 | Two browsers |
| TC-31 | From the staff form | Staff list open; the owner on the customer form | 1. Save an entry with 1 of 2 numbers<br>2. Save one with all its numbers | The first is on the list as «1 من 2», live; the second is never on it and is in the ready list | PRD 02 D2-15; TDR-018 | Two browsers |
| TC-32 | One caption per photo | Tablet; staff list open | 1. Save 2 photos with a different caption each<br>2. Add the number of the first | Two rows, «0 من 1» each; each leaves on its own | PRD 01 D1-27; PRD 02 D2-15 | Two browsers |
| TC-33 | What counts as use, and who gets updates | None | 1. Run LiveReloadSessionTest, SessionLengthTest, ChannelAuthorizationTest and SafeBroadcastTest | They pass: live updates don't count as use, the user's own requests do (in TC-19 the request after Back carries no `X-Live-Update`); "عميل" gets no live update; a save works while the live server is down | PRD 03 D3-45; TDR-018 | Automated test |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data. The «تعديل» button on the rows is built (T-014): a missing one is a difference. Not a difference: «حفظ» dimmed with nothing typed (PRD 02 D2-54 d), the year on a date of an earlier year (D2-54 b) and the time right above the day (D2-54 j).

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
