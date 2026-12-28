# WF-09 — Manage an account from hiring to leaving

**إدارة حساب موظف من أول يوم لحد ما يمشي**

| | |
|---|---|
| Category | Accounts, roles and settings (الحسابات والصلاحيات والإعدادات) |
| Workflow board | [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow |
| Who | studio owner, super admin; the new account |
| Starts when | The owner is logged in. |
| Ends when | The account did its work, was disabled, and can be re-enabled. |
| References | PRD 03 D3-11, D3-14 – D3-18, D3-20, D3-26 – D3-28, D3-31, D3-34, D3-35, D3-39, D3-47 – D3-50, D3-56; TDR-009; design-system.md DS-34, DS-35 |

## Goal

A new person gets an account and works with it; a forgotten PIN is reset; when they leave the account is disabled, and nothing is deleted.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login, lockout | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-008](../tasks/T-008-accounts-management.md) | The accounts screen | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | Role choice | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Landing page, menu, access | Done |
| [T-033](../tasks/T-033-fix-roles-screen-qa-findings.md) | Page look, long role names | Done |
| [T-034](../tasks/T-034-match-tables-fields-and-badges-to-designs.md) | Table, fields and badge look | Done |
| [T-039](../tasks/T-039-one-place-and-shade-for-every-dialog.md) | The place and shade of the account dialogs (DC-02 – DC-05, DC-07) | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Owner | «الحسابات» > «إنشاء حساب»: name, username, role, PIN | The account is in the list, active |
| 2 | New staff | Logs in with it | Lands on «في انتظار رقم الصورة» |
| 3 | Owner | Resets the PIN when it is forgotten | Only the new PIN works |
| 4 | Super admin | Changes the role if needed | The person's screens change |
| 5 | Owner | Disables the account when they leave | They are logged out and can't log in |
| 6 | Owner | Re-enables it if they return | They log in again |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | A new account can log in at once and lands on its role's page | PRD 03 D3-11, D3-41 | TC-01, TC-06, TC-07, TC-12 |
| AC-2 | A reset replaces the old PIN and removes a lock | PRD 03 D3-26; TDR-009 | TC-02, TC-03 |
| AC-3 | A disabled account is logged out and refused until re-enabled | PRD 03 D3-34, D3-50 | TC-04, TC-05 |
| AC-4 | Each role can do only what PRD 03 allows it on accounts | PRD 03 D3-15, D3-28, D3-31, D3-39, D3-49 | TC-06, TC-07, TC-08, TC-09, TC-10, TC-13 |
| AC-5 | Wrong input is refused with a message | TDR-009 | TC-10, TC-11 |
| AC-6 | Accounts are never deleted, and every change is in the history without the PIN | PRD 03 D3-24; TDR-011 | TC-14 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Create and log in | Owner; a second browser | 1. Create a staff account `e2e-qa-…` with a PIN<br>2. Log in with it in the other browser | It is in the list, active; the new user is in the login name list and lands on the waiting list | PRD 03 D3-11, D3-16, D3-41 | Two browsers |
| TC-02 | Reset the PIN | Owner; the QA account | 1. Reset its PIN<br>2. Log in with the old one<br>3. Then the new one | Old refused, new accepted | PRD 03 D3-26 | Browser |
| TC-03 | Reset removes a lock | The QA account, locked by 5 wrong PINs | 1. Owner resets the PIN<br>2. Log in at once | It works without waiting 3 minutes | TDR-009 | Browser |
| TC-04 | Disable while logged in | QA account logged in on another browser | 1. Owner disables it and confirms<br>2. The user opens any page<br>3. Tries to log in | Logged out to the login page; «بيانات الدخول غير صحيحة» | PRD 03 D3-50; TDR-009 | Two browsers |
| TC-05 | Re-enable | After TC-04 | 1. Owner re-enables<br>2. Log in | It works, with the same PIN | PRD 03 D3-34 | Browser |
| TC-06 | Owner account | Owner, then super admin | 1. Owner creates an owner account with a password<br>2. Looks for disable and reset on it<br>3. Super admin does both | Created and logs in with the password; the owner has no reset or disable for it; the super admin does | PRD 03 D3-14, D3-18, D3-28, D3-31, D3-48 | Browser |
| TC-07 | "عميل" account | Owner | 1. Create one<br>2. Log in with it<br>3. Reset<br>4. Disable | It opens the customer form only; it is managed like staff | PRD 03 D3-35, D3-47 | Browser |
| TC-08 | Super admin accounts | Owner, then super admin | 1. Look at the list | Hidden from the owner; shown to the super admin with no actions | PRD 03 D3-49 | Browser |
| TC-09 | Change a role | Super admin; the QA staff account | 1. Change it to a role created later<br>2. The user reloads | Their menu follows the new role; the owner has no role button | PRD 03 D3-39, D3-56 | Two browsers |
| TC-10 | Password owner to a PIN role | Super admin; a QA owner account with a password | 1. Change its role to staff<br>2. Reset its login to a PIN<br>3. Change the role again | First refused: «الحساب ده بيدخل بكلمة مرور. اعمل له رقم سري الأول.»; after the reset it works | PRD 03 D3-56 | Browser |
| TC-11 | Wrong input | Owner, create dialog | 1. Leave the name empty<br>2. A used username in other letter case<br>3. Arabic letters in the username<br>4. A PIN of 3 digits<br>5. Arabic digits | Each is refused under its field and nothing is created | TDR-009 | Browser |
| TC-12 | List updates live | Two owner screens | 1. Create an account on A | It appears on B without a reload | TDR-018 | Two browsers |
| TC-13 | Access | Staff | 1. Look at the menu<br>2. Type `/accounts` | No item, 403 page | PRD 03 D3-15 | Browser |
| TC-14 | History, nothing deleted | Owner, after the cases above | 1. Open «سجل النشاط»<br>2. Look for a delete button on accounts | Created, reset, disabled and re-enabled rows, without the PIN; no way to delete | PRD 03 D3-24; TDR-011 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | قائمة الحسابات — كما يراها صاحب الاستوديو | T-008 · الحسابات | owner | Arabic, light, PC |
| DC-02 | إنشاء حساب موظف — رقم سري من 4 أرقام | T-008 · الحسابات | owner | Arabic, light, PC |
| DC-03 | إنشاء حساب صاحب استوديو — رقم سري أو كلمة مرور | T-008 · الحسابات | owner | Arabic, light, PC |
| DC-04 | إعادة تعيين الرقم السري | T-008 · الحسابات | owner | Arabic, light, PC |
| DC-05 | تأكيد الإيقاف | T-008 · الحسابات | owner | Arabic, light, PC |
| DC-06 | كما يراها مدير النظام — يقدر يغيّر الأدوار ويوقف حسابات أصحاب الاستوديو | T-008 · الحسابات | super admin | Arabic, light, PC |
| DC-07 | تغيير الدور — مدير النظام بس (D3-39) | T-008 · الحسابات | super admin | Arabic, light, PC |
| DC-08 | الوضع الداكن | T-008 · الحسابات | owner | Arabic, dark, PC |
| DC-09 | English (LTR) | T-008 · الحسابات | owner | English, light, PC |
| DC-10 | عرض الموبايل | T-008 · الحسابات | owner | Arabic, light, phone |

## Not covered here

- Creating the role itself: [WF-10](WF-10-create-a-role-and-use-it.md).
- The user's own settings: [WF-12](WF-12-change-my-own-account.md).

## Open questions

None.
