# WF-08 — The owner traces who did what

**صاحب الاستوديو بيتتبع مين عمل إيه في سجل النشاط**

| | |
|---|---|
| Category | Report and activity history (التقرير وسجل النشاط) |
| Workflow board | [التقرير وسجل النشاط](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Reports) — screens by workflow |
| Who | studio owner, super admin; staff (does the actions) |
| Starts when | A question about an entry, an account or a setting. |
| Ends when | The owner has the row, with its old and new values. |
| References | PRD 02 D2-36, D2-45; PRD 03 D3-23, D3-24, D3-36, D3-49, D3-51 – D3-54, D3-61; TDR-011; TDR-018; design-system.md DS-24, DS-33, DS-35, DS-48 |

## Goal

When something looks wrong, the owner finds who did it, when, from which device, and what the value was before.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login rows | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-008](../tasks/T-008-accounts-management.md) | Account rows | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | Prefix rows | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | Entry rows | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | Photo number rows | Done |
| [T-013](../tasks/T-013-search-and-copy.md) | The history link in search | Done |
| [T-014](../tasks/T-014-editing-entries.md) | Edit rows and the link on the edit screen | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history screen | Done |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | Role rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu and access | Done |
| [T-025](../tasks/T-025-print-status.md) | Print rows | Done |
| [T-037](../tasks/T-037-one-live-event-for-several-history-rows.md) | One live history event for several rows | Done |
| [T-033](../tasks/T-033-fix-roles-screen-qa-findings.md) | Page look | Done |
| [T-034](../tasks/T-034-match-tables-fields-and-badges-to-designs.md) | Table and badge look | Done |
| [T-048](../tasks/T-048-history-row-with-the-same-photo-number-twice.md) | The row of an entry with the same number twice | To do |
| [T-049](../tasks/T-049-hide-mobile-in-the-activity-history.md) | The mobile hidden without "See customer mobile" | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Owner | Opens «سجل النشاط» | All dates, newest first, 50 per page |
| 2 | Owner | Filters by user, action type, date or photo number | Only the matching rows |
| 3 | Owner | Chooses a row | Time, account, device and the old and new values |
| 4 | Owner | Or presses the history link on an entry in search | Only that entry's rows, from its first save |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Every action of the daily work and of the management screens has its row | PRD 03 D3-24 | TC-01, TC-03, TC-04 |
| AC-2 | A row tells who, role, when (Cairo), device and old / new values | PRD 03 D3-24, D3-53 | TC-01, TC-04, TC-05 |
| AC-3 | Filters work alone and together; a wrong filter is left out with a message | PRD 03 D3-36, D3-54 | TC-06, TC-07, TC-08, TC-09, TC-10 |
| AC-4 | An entry's history link shows only that entry | PRD 03 D3-36 | TC-01, TC-02 |
| AC-5 | Only the owner and the super admin see the history and its links | PRD 03 D3-23 | TC-13, TC-14 |
| AC-6 | No secret is ever shown, and no row can be changed or removed | TDR-011; T-016 AC 4 | TC-12 |
| AC-7 | New rows appear live | TDR-018 | TC-11 |
| AC-8 | Without "See customer mobile" the history never shows a mobile | PRD 03 D3-61 | TC-15 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | The life of one entry | One QA entry: saved on the tablet, numbered, number corrected, name edited, printed, set back | 1. Owner presses «السجل» on it in search | One row per action, in order, each with the right person, account and values | PRD 03 D3-24, D3-36 | Browser |
| TC-02 | The link on the edit screen | Owner, same entry | 1. Open the edit screen<br>2. Press «السجل»<br>3. Remove the one-entry filter | Same rows; removing it shows every row | PRD 03 D3-36 | Browser |
| TC-03 | Management actions | Owner and super admin | 1. Create an account, reset its PIN, disable it, add a prefix, create a role | Each has its row in its group | PRD 03 D3-51; TDR-011 | Browser |
| TC-04 | Log in, log out, failed login | `test-lock` account | 1. Log in and out<br>2. Type a wrong PIN once | Rows «تسجيل الدخول والخروج» and «دخول خاطئ», with the device | PRD 03 D3-24, D3-51 | Browser |
| TC-05 | Row details | Owner | 1. Choose the name-edit row | Full date and Cairo time, name and role, IP, browser, old and new name | PRD 03 D3-53 | Browser |
| TC-06 | Each filter | Owner | 1. Filter by user<br>2. Action type<br>3. One day<br>4. A range<br>5. Photo number<br>6. All together | Only matching rows each time | PRD 03 D3-36 | Browser |
| TC-07 | "From" after "To" | Owner | 1. Set "From" later than "To" | «تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.»; the dates are left out | PRD 03 D3-54 | Browser |
| TC-08 | Wrong filter in the address | Owner | 1. Open `/activity?user=abc` | «فيه فلتر مش صحيح، اتشال من البحث.» and the rows still show | PRD 03 D3-54 | Browser |
| TC-09 | Pages and sort | More than 50 rows | 1. Next<br>2. Previous<br>3. «الأقدم أولاً»<br>4. Next | 50 per page; filters and order are kept | PRD 03 D3-36 | Browser |
| TC-10 | Nothing matches | Owner | 1. Filter a day with no rows | «مفيش نشاط بالفلاتر دي.», «عرض 0 من 0», both buttons disabled | PRD 03 D3-53 | Browser |
| TC-11 | Live | Owner on the history; staff on another browser | 1. Staff add a photo number | The row appears without a reload | TDR-018 | Two browsers |
| TC-12 | No secrets, no changes | Owner | 1. Open the login-reset and account-created rows<br>2. Look for edit or delete | The method only, never a PIN or password; no way to change a row | TDR-011 | Browser |
| TC-13 | Access | Staff | 1. Look at the menu, a search result and the edit screen<br>2. Type `/activity` | No item, no links, 403 page | PRD 03 D3-23 | Browser |
| TC-14 | Super admin rows | Owner, then super admin | 1. Open the user filter and the rows of a super admin | Both see the rows; only the super admin finds super admin accounts in the user list | PRD 03 D3-52 | Browser |
| TC-15 | Role without the mobile | A QA role with "View edit history" and not "See customer mobile"; a QA entry whose mobile was changed | 1. Open the details of its «إدخال عميل» row<br>2. Of the row where the mobile changed | «رقم الموبايل» shows «مخفي» in both; no number anywhere; the owner still sees the old and new mobile | PRD 03 D3-61 | Browser |
| TC-16 | Same number twice in one entry | Owner; a QA entry with the same photo number twice; the development server running | 1. Open «سجل النشاط» | The row shows the number twice; no error in the console | PRD 02 D2-3; T-048 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | السجل مع التفاصيل — تعديل بيانات مختار | T-016 · سجل النشاط | owner | Arabic, light, PC |
| DC-02 | من غير اختيار | T-016 · سجل النشاط | owner | Arabic, light, PC |
| DC-03 | سجل عميل واحد — من زرار «السجل» في البحث | T-016 · سجل النشاط | owner | Arabic, light, PC |
| DC-04 | فلتر نوع الإجراء — تصحيح رقم صورة | T-016 · سجل النشاط | owner | Arabic, light, PC |
| DC-05 | الوضع الداكن | T-016 · سجل النشاط | owner | Arabic, dark, PC |
| DC-06 | English (LTR) | T-016 · سجل النشاط | owner | English, light, PC |
| DC-07 | عرض الموبايل | T-016 · سجل النشاط | owner | Arabic, light, phone |
| DC-08 | من غير صلاحية رؤية الموبايل | T-016 · سجل النشاط | a role without "See customer mobile" | Arabic, light, PC |
| DC-09 | من غير الموبايل — اتغيّر هو بس | T-016 · سجل النشاط | a role without "See customer mobile" | Arabic, light, PC |

## Not covered here

- Reading the printing counts: [WF-07](WF-07-owner-checks-printing-report.md).

## Open questions

None.
