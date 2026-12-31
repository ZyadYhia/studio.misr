# WF-11 — Change the camera's photo number prefixes

**تغيير بادئات رقم الصورة**

| | |
|---|---|
| Category | Accounts, roles and settings (الحسابات والصلاحيات والإعدادات) |
| Workflow board | [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow |
| Who | studio owner, super admin; staff (uses them) |
| Starts when | The owner opens «الإعدادات». |
| Ends when | Staff see the new prefixes; old photo numbers are unchanged. |
| References | PRD 02 D2-19, D2-22 – D2-24, D2-26, D2-38 – D2-40, D2-48; TDR-018; design-system.md DS-30, DS-32, DS-35 |

## Goal

When the camera's file names change, the owner updates the prefixes and staff use them at once, while saved numbers stay as they were.

> The prefixes belong to the local data. Write down the list and the default before the first case, change only `QA…` prefixes, and put the default back at the end.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-009](../tasks/T-009-settings-photo-number-prefixes.md) | The settings screen | Done |
| [T-010](../tasks/T-010-customer-entry-form.md) | The prefix list on the staff form | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu and access | Done |
| [T-033](../tasks/T-033-fix-roles-screen-qa-findings.md) | Page look | Done |
| [T-034](../tasks/T-034-match-tables-fields-and-badges-to-designs.md) | Card title, fields and badge look | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The delete confirmation's place and shade (DC-04) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the prefix alerts (DC-05, DC-06) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error and the app shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button, and «البادئة» while there is no default prefix | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Owner | Adds a prefix | It is in the list |
| 2 | Owner | Marks it as the default | It moves to the top with «الافتراضية» |
| 3 | Staff | Open the entry form | The prefix list opens on the new default |
| 4 | Owner | Edits or deletes an old prefix | It is gone from the list; saved photo numbers don't change |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Changes reach the staff's prefix list at once | PRD 02 D2-19; TDR-018 | TC-01 |
| AC-2 | The list opens on the default; with no default it opens empty | PRD 02 D2-26, D2-39 | TC-02, TC-05 |
| AC-3 | At least one prefix always exists, and none is repeated | PRD 02 D2-39, D2-40 | TC-06, TC-07, TC-08, TC-09 |
| AC-4 | Saved photo numbers never change | PRD 02 D2-24 | TC-03, TC-04 |
| AC-5 | Only the owner and the super admin change prefixes, and each change is in the history | PRD 02 D2-38; PRD 03 D3-24 | TC-10, TC-11 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Add and use | Owner on settings; staff on the entry form in another browser. The prefixes and the default are written down first | 1. Owner adds `QA_` | `QA_` is in the staff's list without a reload | PRD 02 D2-22; TDR-018 | Two browsers |
| TC-02 | New default | After TC-01 | 1. Mark `QA_` as default<br>2. Staff open the form | It is first with «الافتراضية»; the form opens on it | PRD 02 D2-26; DS-32 | Browser |
| TC-03 | Old numbers stay | An entry saved with `QA_0045` | 1. Rename `QA_` to `QB_`<br>2. Read the entry's number in its history row | It is still `QA_0045` | PRD 02 D2-24 | Browser |
| TC-04 | Old numbers stay, in the data | None | 1. Run T-009's test for saved photo numbers | It passes | T-009 AC 3 | Automated test |
| TC-05 | Delete the default | `QB_` is the default and other prefixes exist | 1. Delete `QB_`<br>2. Staff open the form | The settings screen warns there is no default; the staff list opens empty and a prefix must be picked | PRD 02 D2-39 | Browser |
| TC-06 | Repeated prefix | Owner | 1. Add one that exists<br>2. Edit another QA prefix to the same value | «البادئة دي موجودة بالفعل» both times | DS-32 | Browser |
| TC-07 | Last prefix | None | 1. Run T-009's test that the last prefix can't be deleted | It passes | PRD 02 D2-39; T-009 AC 2 | Automated test |
| TC-08 | Cancel a delete | Owner | 1. Delete<br>2. «إلغاء» | The prefix stays | DS-32 | Browser |
| TC-09 | Any characters | Owner | 1. Add `QA-٢ #` | Accepted as typed | PRD 02 D2-40 | Browser |
| TC-10 | Access | Staff | 1. Look at the menu<br>2. Type `/settings/photo-number-prefixes` | No item, 403 page | PRD 02 D2-38 | Browser |
| TC-11 | History | Owner | 1. Open «سجل النشاط», group «تغيير الإعدادات» | Added, changed (old and new), default set and deleted rows | PRD 03 D3-24, D3-51 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | قائمة البادئات — IMG_ هي الافتراضية | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-02 | تعديل بادئة | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-03 | إضافة بادئة مكررة — مرفوضة | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-04 | تأكيد الحذف | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-05 | محاولة حذف آخر بادئة — مرفوضة | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-06 | مفيش بادئة افتراضية — تحذير | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, PC |
| DC-07 | الوضع الداكن | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, dark, PC |
| DC-08 | English (LTR) | T-009 · الإعدادات: بادئات رقم الصورة | owner | English, light, PC |
| DC-09 | عرض الموبايل | T-009 · الإعدادات: بادئات رقم الصورة | owner | Arabic, light, phone |

## Not covered here

- Typing photo numbers: [WF-02](WF-02-staff-enters-customer-data-on-pc.md) and [WF-03](WF-03-add-photo-numbers-from-waiting-list.md).

## Open questions

None.
