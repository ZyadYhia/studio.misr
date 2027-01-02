# WF-02 — Staff enter a customer's data on the PC

**الموظف بيدخل بيانات العميل من الكمبيوتر**

| | |
|---|---|
| Category | Customer entry (إدخال بيانات العميل) |
| Workflow board | [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow |
| Who | staff, studio owner, super admin |
| Starts when | The staff member is logged in and opens «إدخال بيانات عميل». |
| Ends when | The entry is saved, with or without its photo numbers. |
| References | PRD 01 (all); PRD 02 D2-3, D2-16, D2-22, D2-23, D2-26, D2-39, D2-49, D2-50; PRD 03 permission table, D3-24; TDR-011; TDR-018; design-system.md DS-22, DS-23, DS-30, DS-37, DS-45 |

## Goal

A staff member saves a customer's data from the PC and, if the customer was already photographed, their photo number in the same form.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | Themes and languages | Done |
| [T-006](../tasks/T-006-authentication.md) | Staff login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | The prefixes in the dropdown | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The staff form | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | A role without "Add photo number" | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | The menu and access | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | The app shell | Done |
| [T-038](../tasks/T-038-review-dialog-closes-at-once-after-saving.md) | The review dialog closes at once after «تأكيد» | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The review dialog's place and shade | Done |
| [T-041](../tasks/T-041-caption-choice-fits-narrow-screens.md) | The caption choice at phone width (TC-16, DC-07) | Done |
| [T-042](../tasks/T-042-customer-form-title-height-and-banner-icon.md) | The place of the check banner's icon at phone width (TC-17, DC-07) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the check banner and the form's messages (TC-17) | Done |
| [T-044](../tasks/T-044-staff-form-banner-size-and-prefix-border.md) | The size of the check banner's text, and the border of an unchosen prefix (TC-09, TC-17, DC-01 – DC-07) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error, the prefix list's arrow and the app shell (DC-01 – DC-06) | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button (DC-01 – DC-06) and «البادئة» while no prefix is chosen (DC-03) | Done |
| [T-060](../tasks/T-060-review-dialog-values-start-together.md) | Where the values start in the review dialog | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Staff | Opens «إدخال بيانات عميل» | The form with the check banner and the photo number part |
| 2 | Staff | Types the customer's data and the number of photos | Same rules as the tablet |
| 3 | Staff | If the customer was photographed, picks the prefix and types the number | A number used today shows a warning, and saving stays allowed |
| 4 | Staff | «حفظ», reads the dialog, «تأكيد» | Saved; the message depends on whether every photo got its number |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Staff, owner and super admin can save a customer's data from the PC under the same rules as the tablet | PRD 01 D1-1, D1-36 | TC-01, TC-11, TC-13, TC-14, TC-15 |
| AC-2 | Photo numbers are optional; prefix from the list only, number part in English digits saved as typed | PRD 01 D1-17; PRD 02 D2-16, D2-23, D2-49 | TC-02, TC-03, TC-04, TC-08, TC-09 |
| AC-3 | A number already used today warns before saving and never blocks | PRD 02 D2-3, D2-50 | TC-05, TC-06, TC-07 |
| AC-4 | The message after saving is right for each case | PRD 01 D1-20 | TC-01, TC-02, TC-03, TC-04 |
| AC-5 | Without "Add photo number" the photo number part is hidden | PRD 01 D1-17 | TC-10 |
| AC-6 | Every save is in the activity history | PRD 03 D3-24 | TC-02, TC-12 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Without a photo number | Staff, Arabic | 1. Fill the name<br>2. Save and confirm | «شكرًا لك، اتفضل للمصور»; the form is empty | PRD 01 D1-20 | Browser |
| TC-02 | With a photo number | Staff, a default prefix exists | 1. Fill the name<br>2. Type `0045`<br>3. Save and confirm | The prefix list opens on the default; the message is «شكرًا لك» alone; the history shows the prefix + `0045` unchanged | PRD 01 D1-17, D1-20; PRD 02 D2-16, D2-26 | Browser |
| TC-03 | Two photos, one number missing | Staff | 1. Set 2 photos, same caption<br>2. Type one number<br>3. Save | One number field per photo; the message is «شكرًا لك، اتفضل للمصور» | PRD 01 D1-17, D1-20 | Browser |
| TC-04 | Two photos, different captions, both numbered | Staff | 1. Set 2 photos, different captions<br>2. A number under each<br>3. Save | Two entries, each with its own number; the message is «شكرًا لك» | PRD 01 D1-17, D1-20, D1-27 | Browser |
| TC-05 | Number used today | Staff, a QA entry saved today with a known number | 1. Type the same prefix and number<br>2. Save | The warning shows under the field while typing; the save works | PRD 02 D2-3, D2-50 | Browser |
| TC-06 | Same number twice in one form | Staff, 2 photos | 1. Type the same number in both fields | The warning shows; the save works | PRD 02 D2-50 | Browser |
| TC-07 | Duplicate warning is live | Two staff screens on the form | 1. On A type a number and don't save<br>2. On B save an entry with that number | The warning appears on A without a reload | PRD 02 D2-50; TDR-018 | Two browsers |
| TC-08 | Arabic digits or letters in the number | Staff | 1. Type `٠٠٤٥`<br>2. Then `45a`<br>3. Save | «اكتب الأرقام بالإنجليزي (0–9)»; the save is blocked | PRD 02 D2-49 | Browser |
| TC-09 | No default prefix | The default is written down, then deleted and added again unmarked for this case | 1. Open the form<br>2. Type a number with no prefix<br>3. Save<br>4. Pick a prefix<br>5. Save | The list opens empty; «اختار البادئة», with a red border on the number only; after picking, the save works | PRD 02 D2-39, D2-49; design-system.md DS-30 (T-044) | Browser |
| TC-10 | Role without "Add photo number" | A QA role with "Enter customer data" only | 1. Open the form | No photo number part; the subtitle is «سجّل بيانات العميل.» | PRD 01 D1-17 | Browser |
| TC-11 | Owner and super admin | Each one logged in | 1. Save one entry each | Same form and result as staff | PRD 03 D3-9, D3-10 | Browser |
| TC-12 | History | Owner, after TC-02 | 1. Open «سجل النشاط» | A «إدخال عميل» row and a «إضافة رقم صورة» row with the staff member, time and values | PRD 03 D3-24, D3-51 | Browser |
| TC-13 | Cancel and back to edit | Staff, form filled | 1. «حفظ»<br>2. «رجوع للتعديل»<br>3. «إلغاء» | The data is kept after going back; cancel empties the form; nothing is saved | PRD 01 D1-22, D1-34 | Browser |
| TC-14 | The review dialog closes at once | Staff, form filled | 1. «حفظ»<br>2. «تأكيد», and watch the dialog | The dialog and its shade are gone at once; it is never seen empty | design-system.md DS-23 (T-038) | Browser |
| TC-15 | The review dialog's place and shade | Staff, form filled | 1. «حفظ» | The dialog opens in the middle of the screen over the grey shade, as on the tablet | design-system.md DS-41 (T-039) | Browser |
| TC-16 | The caption choice on a phone | Staff, 390 px wide | 1. Set 2 photos<br>2. Pick each option<br>3. Repeat in English | The two options sit one under the other, each on one line inside the card; the page does not scroll sideways; the picked option is marked | design-system.md DS-45 (T-041) | Browser |
| TC-17 | The check banner on a phone | Staff, English, 390 px wide | 1. Open the form | The text takes two lines and the icon is beside the first one; the letters have normal spacing; the text is 14 px and its first line ends with "entered" | design-system.md DS-22 (T-042, T-044), DS-46 (T-043) | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | الكمبيوتر: إدخال عميل — رقم الصورة اختياري | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-02 | الكمبيوتر: رقم صورة مكرر — تحذير، والحفظ مسموح | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-03 | الكمبيوتر: رقم من غير بادئة — مفيش بادئة افتراضية أو البادئة اتمسحت | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-04 | الكمبيوتر: أرقام عربي في رقم الصورة — الحفظ ممنوع | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-05 | الكمبيوتر: من غير صلاحية «إضافة رقم صورة» — جزء رقم الصورة مش ظاهر | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-06 | الكمبيوتر: بعد الحفظ وناقص رقم صورة — لو كل الصور ليها أرقام: «شكرًا لك» بس | T-010 · إدخال بيانات العميل | staff | Arabic, light, PC |
| DC-07 | فورم الموظف: صورتين — الاختيارين تحت بعض (T-041) | T-010 · إدخال بيانات العميل | staff | English, light, phone |

## Not covered here

- Adding photo numbers later, from the waiting list: [WF-03](WF-03-add-photo-numbers-from-waiting-list.md).
- Changing a saved entry: [WF-06](WF-06-fix-customer-data-or-photo-number.md).

## Open questions

None.
