# WF-10 — Create a role and give it to someone

**إنشاء دور جديد وإعطاؤه لموظف**

| | |
|---|---|
| Category | Accounts, roles and settings (الحسابات والصلاحيات والإعدادات) |
| Workflow board | [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow |
| Who | super admin; an account with the new role |
| Starts when | The super admin is on «الأدوار والصلاحيات». |
| Ends when | The person works with the role; an unused role can be removed. |
| References | PRD 03 D3-2, D3-9, D3-37 – D3-41, D3-44, D3-51, D3-55 – D3-58; TDR-010; TDR-018; design-system.md DS-25, DS-34 |

## Goal

The super admin makes a role from the existing permissions, gives it to an account, and that person can open exactly what was ticked.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-008](../tasks/T-008-accounts-management.md) | The accounts screen | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | The roles screen | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu and landing page by permission | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | The 403 page | Done |
| [T-033](../tasks/T-033-fix-roles-screen-qa-findings.md) | Role names, checkboxes, page look | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The place and shade of the role dialogs (DC-04 – DC-06) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the fixed role's note (DC-03) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error and the app shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Super admin | Creates a role and types its name | It is in the list with no permissions |
| 2 | Super admin | Ticks permissions, «حفظ الصلاحيات» | Saved |
| 3 | Super admin | Gives the role to an account on «الحسابات» | The account shows the role |
| 4 | The person | Logs in | Lands on the first screen the role allows; the menu shows only those |
| 5 | Super admin | Changes the ticks | The person's menu follows on their next reload |
| 6 | Super admin | Renames the role, or removes it once nobody has it | Done, and in the history |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | A role gives exactly the screens and actions ticked, on the next request | PRD 03 D3-37, D3-41; TDR-010 | TC-01, TC-02, TC-03, TC-04, TC-05 |
| AC-2 | Only the super admin manages roles and gives them | PRD 03 D3-9, D3-39 | TC-11 |
| AC-3 | Built-in roles are protected | PRD 03 D3-38, D3-40 | TC-06, TC-07 |
| AC-4 | Role names follow the rules | PRD 03 D3-57 | TC-08, TC-09 |
| AC-5 | A role in use can't be removed | PRD 03 D3-40 | TC-10 |
| AC-6 | Every change is in the history and open screens update | PRD 03 D3-51; TDR-018 | TC-09, TC-12, TC-13 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Role to a working account | Super admin; a second browser | 1. Create `e2e-role-qa-…`<br>2. Tick "Search and copy" only<br>3. Save<br>4. Create an account with it<br>5. Log in there | The user lands on «البحث», sees only that menu item, and other addresses give the 403 page | PRD 03 D3-37, D3-39, D3-41 | Two browsers |
| TC-02 | Add a permission | After TC-01, the user logged in | 1. Super admin ticks "Add photo number" and saves<br>2. The user reloads | «في انتظار رقم الصورة» is in the menu and opens | TDR-010 | Two browsers |
| TC-03 | Take a permission away | After TC-02 | 1. Untick it and save<br>2. The user opens that address | 403 page | TDR-010 | Two browsers |
| TC-04 | Role with no permissions | A QA account with an empty role | 1. Log in | The "not allowed" page without a way back; the user menu works | PRD 03 D3-41, D3-58 | Browser |
| TC-05 | Ticks not saved | Super admin | 1. Change ticks<br>2. Open another role<br>3. Come back | The last saved ticks show | PRD 03 D3-58 | Browser |
| TC-06 | Built-in roles | Super admin | 1. Open each built-in role | Super admin and "عميل": locked. Studio owner and staff: ticks can change. None can be renamed or removed | PRD 03 D3-38, D3-40 | Browser |
| TC-07 | Which permissions are offered | Super admin, a new role | 1. Count the permissions | 19 in three groups; none of the five for the super admin only | PRD 03 D3-55 | Browser |
| TC-08 | Names | Super admin | 1. Try empty<br>2. An existing name in other letter case<br>3. "STAFF"<br>4. 256 characters | «اكتب اسم الدور.», «فيه دور بالاسم ده.» twice, «الاسم طويل أوي.» | PRD 03 D3-57 | Browser |
| TC-09 | Rename | Super admin; the QA role in use | 1. Rename it<br>2. Look at the accounts screen and the user's sidebar after a reload | The new name shows in both | PRD 03 D3-40, D3-46 | Browser |
| TC-10 | Remove | Super admin | 1. Try to remove the role in use<br>2. Give the account another role<br>3. Remove it | Not possible while used; then removed after the confirmation | PRD 03 D3-40 | Browser |
| TC-11 | Access | Owner, then staff | 1. Look at the menu<br>2. Type `/roles` | No item, 403 page | PRD 03 D3-9 | Browser |
| TC-12 | Two super admin screens | Roles open on both | 1. Create a role on A | It appears on B without a reload | TDR-018 | Two browsers |
| TC-13 | History | Super admin, after the cases above | 1. Open «سجل النشاط», group «الأدوار والصلاحيات» | Created, permissions changed (old and new lists), renamed and deleted rows; the account's role change is under «الحسابات» | PRD 03 D3-51, D3-53 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | دور «موظف» — أساسي | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-02 | دور متضاف بعدين — «مصوّر» | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-03 | دور ثابت — مدير النظام | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-04 | إنشاء دور | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-05 | تغيير الاسم | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-06 | تأكيد الحذف | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, PC |
| DC-07 | الوضع الداكن | T-017 · الأدوار والصلاحيات | super admin | Arabic, dark, PC |
| DC-08 | English (LTR) | T-017 · الأدوار والصلاحيات | super admin | English, light, PC |
| DC-09 | عرض الموبايل | T-017 · الأدوار والصلاحيات | super admin | Arabic, light, phone |

## Not covered here

- The rest of an account's life: [WF-09](WF-09-manage-an-account.md).
- Role changes kept after an update: [WF-15](WF-15-update-the-system-on-the-studio-host.md).
- What the screens opened by the role do: their own workflows. A screen not built yet shows «هذه الشاشة قيد التنفيذ» (DS-25); here only opening or refusing it is checked.

## Open questions

None.
