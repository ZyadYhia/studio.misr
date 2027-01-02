# WF-01 — Customer enters their data on the tablet

**العميل بيدخل بياناته على التابلت**

| | |
|---|---|
| Category | Customer entry (إدخال بيانات العميل) |
| Workflow board | [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow |
| Who | "عميل" (tablet); staff to log the tablet in |
| Starts when | The tablet is on the login page. |
| Ends when | The entry is saved without a photo number and the form is empty, in Arabic. |
| References | PRD 01 (all); PRD 03 D3-8, D3-21, D3-22, D3-25, D3-41; TDR-009; TDR-013; TDR-018; design-system.md DS-9, DS-11, DS-22, DS-23, DS-29, DS-34, DS-37, DS-45 |

## Goal

A customer types their own caption data on the tablet, checks it, saves it, and leaves an empty Arabic form for the next customer.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | Fonts, themes, languages | Done |
| [T-006](../tasks/T-006-authentication.md) | "عميل" login, session that never expires | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates (the tablet receives none) | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The form, its checks, the confirmation, the messages | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | The tablet kept on the form only | Done |
| [T-022](../tasks/T-022-studio-logo.md) | Logo in the tablet header | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | Tablet header | Done |
| [T-038](../tasks/T-038-review-dialog-closes-at-once-after-saving.md) | The review dialog closes at once after «تأكيد» | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The review dialog's place and shade (DC-04) | Done |
| [T-040](../tasks/T-040-tablet-message-place-and-header-switch-size.md) | The place of the English thank-you message (DC-07), the size of the header switches and their chosen option in dark (DC-08) | Done |
| [T-041](../tasks/T-041-caption-choice-fits-narrow-screens.md) | The caption choice at phone width (TC-16, DC-11, DC-12) | Done |
| [T-042](../tasks/T-042-customer-form-title-height-and-banner-icon.md) | The height of the title and the place of the check banner's icon (TC-17, DC-01 – DC-12) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the check banner and the form's messages (TC-17, DC-01 – DC-12) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error (DC-03) and the photo's number square (DC-02) | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The English name of the theme switch, for screen readers (DC-09, DC-12) | Done |
| [T-060](../tasks/T-060-review-dialog-values-start-together.md) | Where the values start in the review dialog (DC-04) | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Staff | Logs the tablet in with the "عميل" account and its PIN | The customer form opens; no menu |
| 2 | Customer | Chooses the number of photos and, for several, the same or a different caption | One set of fields, or one per photo |
| 3 | Customer | Types the name and, if they want, extra info and mobile | Mistakes are shown while typing |
| 4 | Customer | Presses «حفظ» | «راجع البيانات قبل الحفظ» opens with what was typed |
| 5 | Customer | Presses «تأكيد» (or «رجوع للتعديل» to correct) | Saved: the form is empty and Arabic, «شكرًا لك، اتفضل للمصور» shows for 5 seconds |
| 6 | Next customer | Starts typing | Nothing of the previous customer is left |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | The "عميل" account opens the customer form only; every other address leads back to it | PRD 01 D1-23, PRD 03 D3-8 | TC-12, TC-14 |
| AC-2 | Only valid data is saved; each mistake shows its message | PRD 01 D1-10 – D1-15 | TC-06, TC-07, TC-08 |
| AC-3 | Nothing is saved before «تأكيد», and «رجوع للتعديل» keeps everything typed | PRD 01 D1-33, D1-34 | TC-01, TC-02, TC-03, TC-13 |
| AC-4 | The same caption for N photos saves one entry; a different caption per photo saves N entries | PRD 01 D1-26, D1-27; T-010 | TC-04, TC-05 |
| AC-5 | After saving or cancelling, the form is empty and in Arabic for the next customer | PRD 01 D1-21, D1-22, D1-24 | TC-01, TC-09, TC-10, TC-15 |
| AC-6 | When the save fails nothing typed is lost | PRD 01 D1-38 | TC-11 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | One photo, all fields | Tablet, Arabic | 1. Type an Arabic name, both extra-info fields and a valid mobile<br>2. «حفظ»<br>3. «تأكيد» | The dialog lists name, mobile, extra info 1 and 2; then the form is empty and «شكرًا لك، اتفضل للمصور» shows for 5 seconds | PRD 01 D1-20, D1-21, D1-31, D1-33 | Browser |
| TC-02 | Name only | Tablet, Arabic | 1. Type only the name<br>2. «حفظ» | The dialog shows the name only; no empty lines | PRD 01 D1-2, D1-33 | Browser |
| TC-03 | Back to edit | Tablet, Arabic | 1. Fill the form<br>2. «حفظ»<br>3. «رجوع للتعديل»<br>4. Change the name<br>5. «حفظ»<br>6. «تأكيد» | Everything typed was kept; only the corrected data is saved, once | PRD 01 D1-34 | Browser |
| TC-04 | Three photos, same caption | Tablet, Arabic | 1. Set 3 photos<br>2. «نفس الكلام لكل الصور»<br>3. Fill once<br>4. Save | One entry is saved with 3 expected photos | PRD 01 D1-26; T-010 AC 4 | Browser |
| TC-05 | Three photos, different captions | Tablet, Arabic | 1. Set 3 photos<br>2. «كلام مختلف لكل صورة»<br>3. Fill photo 1 with a mobile<br>4. Change the mobile of photo 3<br>5. Save | The mobile of photo 1 is filled in for photos 2 and 3 and can be changed; the dialog has one block per photo; 3 entries are saved | PRD 01 D1-27, D1-28, D1-35 | Browser |
| TC-06 | Name mistakes | Tablet, Arabic | 1. Try an empty name<br>2. English letters<br>3. Tashkeel<br>4. «ـ»<br>5. A digit | Empty: «اكتب الاسم». The others: «الاسم بالحروف العربي والمسافات بس، من غير تشكيل أو علامات». The save is blocked | PRD 01 D1-11; Tablet design | Browser |
| TC-07 | Extra info | Tablet, Arabic | 1. Try «KG2»<br>2. «KG.2 (أ)»<br>3. «الصف ٣»<br>4. «@» | The first two are accepted as typed; Arabic digits: «اكتب الأرقام بالإنجليزي (0–9)»; «@» is refused with the list of allowed characters | PRD 01 D1-12, D1-14, D1-15 | Browser |
| TC-08 | Mobile | Tablet, Arabic | 1. Try 10 digits<br>2. 12 digits<br>3. A number starting 013<br>4. Arabic digits<br>5. A valid 010, 011, 012 and 015 number<br>6. Leave it empty | Wrong ones are refused with a message; the valid ones and the empty field are accepted | PRD 01 D1-2, D1-10, D1-13, D1-14 | Browser |
| TC-09 | English customer | Tablet | 1. Switch to English<br>2. Fill and save | Banner, dialog and buttons are English; after saving the form is Arabic and the message is "Thank you, please go to the photographer.", right next to its check icon | PRD 01 D1-20, D1-24, D1-37; design-system.md DS-37 | Browser |
| TC-10 | Cancel | Tablet, English, form filled | 1. Press "Cancel" | The form is empty, in Arabic, and nothing was saved | PRD 01 D1-22, D1-24 | Browser |
| TC-11 | Save fails | Tablet, form filled, network turned off in the browser tools | 1. «حفظ»<br>2. «تأكيد»<br>3. Turn the network on<br>4. Save again | The dialog closes, «البيانات متحفظتش، حاول تاني» shows, everything typed stays; the second save works and removes the alert | PRD 01 D1-38 | Browser |
| TC-12 | Only the form opens | Tablet | 1. Type `/entries/waiting`, `/search`, `/accounts` and an unknown address | Each leads back to the customer form; there is no menu and no photo number field | PRD 01 D1-3, D1-23; PRD 03 D3-8 | Browser |
| TC-13 | Double press on «تأكيد» | Tablet, form filled | 1. «حفظ»<br>2. Press «تأكيد» twice quickly | One entry is saved | T-010 AC 4 | Browser |
| TC-14 | The tablet stays logged in | Tablet logged in | 1. Close and reopen the browser | The form opens with no login | PRD 03 D3-22 | Browser |
| TC-15 | The review dialog closes at once | Tablet | 1. Switch to English, fill the form<br>2. "Save", then "Confirm", and watch the dialog<br>3. Repeat in Arabic | The dialog and its shade are gone at once; it is never seen empty, in the other language or in another place | design-system.md DS-23 (T-038) | Browser |
| TC-16 | The caption choice on a phone | Tablet, 390 px wide | 1. Set 2 photos<br>2. Pick each option<br>3. Repeat in English | The two options sit one under the other, each on one line inside the card; the page does not scroll sideways; the picked option is marked | design-system.md DS-45 (T-041) | Browser |
| TC-17 | The top of the form | Tablet, 1024 px, then 390 px wide | 1. Look at the title and the check banner<br>2. Repeat in English | The title line is 39 px high. The banner's icon is beside the first line of its text, also at 390 px where the text takes two lines. In English at 390 px the first line ends with "data", as drawn | design-system.md DS-22, DS-34 (T-042), DS-46 (T-043) | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | التابلت: صورة واحدة — البيانات مكتوبة | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-02 | التابلت: كذا صورة ببيانات مختلفة — الموبايل بيتنقل من الصورة الأولى | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-03 | التابلت: أخطاء الإدخال — حروف غير عربي، أرقام عربي، موبايل غلط | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-04 | التابلت: «راجع البيانات» — قبل الحفظ (DS-23) | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-05 | التابلت: بعد الحفظ — الرسالة 5 ثواني | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-06 | التابلت: الحفظ فشل — البيانات فضلت زي ما هي | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-07 | التابلت: بعد حفظ عميل بالإنجليزي — الفورم رجعت عربي والرسالة بلغة العميل | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, tablet |
| DC-08 | الوضع الداكن | T-010 · إدخال بيانات العميل | "عميل" | Arabic, dark, tablet |
| DC-09 | English (LTR) | T-010 · إدخال بيانات العميل | "عميل" | English, light, tablet |
| DC-10 | عرض الموبايل | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, phone |
| DC-11 | عرض الموبايل: صورتين — الاختيارين تحت بعض (T-041) | T-010 · إدخال بيانات العميل | "عميل" | Arabic, light, phone |
| DC-12 | English: صورتين — الاختيارين تحت بعض (T-041) | T-010 · إدخال بيانات العميل | "عميل" | English, light, phone |

## Not covered here

- Data entry by staff on a PC: [WF-02](WF-02-staff-enters-customer-data-on-pc.md).
- Finding the entry and adding its photo number: [WF-03](WF-03-add-photo-numbers-from-waiting-list.md).

## Open questions

None.
