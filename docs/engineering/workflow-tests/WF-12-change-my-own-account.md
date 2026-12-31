# WF-12 — Change my own name and login

**تعديل بيانات حسابي وطريقة الدخول**

| | |
|---|---|
| Category | Accounts, roles and settings (الحسابات والصلاحيات والإعدادات) |
| Workflow board | [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow |
| Who | staff, studio owner, super admin |
| Starts when | The user opens «إعدادات حسابي» from the user menu. |
| Ends when | The new details are used everywhere and at the next login. |
| References | PRD 03 D3-17, D3-18, D3-28, D3-30, D3-33, D3-60; TDR-009; TDR-011 |

## Goal

A user changes their own name or username; the owner and the super admin also choose how they log in, and it works at the next login.

> Use QA accounts made for this run, never a seeded test account: a changed username or login would break the others.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-006](../tasks/T-006-authentication.md) | Login | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-008](../tasks/T-008-accounts-management.md) | The accounts screen that shows the change | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | The user menu | Done |
| [T-024](../tasks/T-024-own-account-settings.md) | The account settings screen | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the staff note (DC-04) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The ring of a field with an error and the app shell | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button, and "Theme" in the user menu | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | User | User menu > «إعدادات حسابي» | The cards their permissions allow |
| 2 | User | Changes name or username, saves | «تم الحفظ» |
| 3 | Owner | Chooses PIN or password, types it twice, saves | «تم الحفظ — استخدمها في الدخول الجاي» |
| 4 | Owner | Logs out and in with the new one | The old one no longer works |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Staff, owner and super admin change their own name and username; usernames stay unique | PRD 03 D3-33 | TC-01, TC-09 |
| AC-2 | The owner and the super admin choose PIN or password, and only the new one works | PRD 03 D3-30 | TC-02, TC-03, TC-04, TC-09 |
| AC-3 | Staff can't change their PIN here, and "عميل" has no settings | PRD 03 D3-33, D3-60 | TC-07, TC-08 |
| AC-4 | Wrong input is refused with a message | PRD 03 D3-60; TDR-009 | TC-05, TC-06 |
| AC-5 | The change shows on open accounts screens and in the history, without the secret | TDR-011; TDR-018 | TC-01, TC-10 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Staff change name and username | A QA staff account; owner on the accounts screen in another browser | 1. Change both<br>2. Save<br>3. Log out<br>4. Log in with the new username | «تم الحفظ»; the sidebar and the owner's list show the new name without a reload; the login works | PRD 03 D3-33, D3-60; TDR-018 | Two browsers |
| TC-02 | PIN to password | A QA owner account with a PIN | 1. Choose password<br>2. Type it twice<br>3. Save<br>4. Log out<br>5. Try the PIN<br>6. Try the password | The PIN is refused, the password works | PRD 03 D3-30 | Browser |
| TC-03 | Password to PIN | After TC-02 | 1. Choose PIN<br>2. Type it twice<br>3. Save<br>4. Log in | The PIN works, the password is refused | PRD 03 D3-30 | Browser |
| TC-04 | Password with a space at the end | A QA owner account | 1. Set a password that ends with a space<br>2. Log in with it | It works exactly as typed | TDR-009 | Browser |
| TC-05 | Confirmation differs | A QA owner account | 1. Type two different PINs<br>2. Save | «التأكيد مش زي اللي كتبته.» under the confirmation; the login didn't change | PRD 03 D3-60 | Browser |
| TC-06 | Wrong name, username or PIN | QA accounts | 1. Empty name<br>2. Another account's username<br>3. Arabic username<br>4. 3-digit PIN<br>5. Arabic digits | Each is refused under its field | TDR-009 | Browser |
| TC-07 | Staff see their part only | Staff | 1. Open the screen | The details card and the note that the owner changes the PIN; no login card | PRD 03 D3-60 | Browser |
| TC-08 | "عميل" | Tablet | 1. Type `/account` | Back to the customer form | PRD 03 D3-33 | Browser |
| TC-09 | Super admin | None | 1. Run T-024's tests for the super admin's name and login method | They pass | T-024 AC 1, 2 | Automated test |
| TC-10 | History | Owner | 1. Open «سجل النشاط», group «الحسابات» | «تعديل بيانات الحساب» with old and new values; «تغيير طريقة الدخول» with the method only | TDR-011 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | صاحب الاستوديو — كلمة مرور | T-024 · إعدادات حسابي | owner | Arabic, light, PC |
| DC-02 | التحويل لرقم سري | T-024 · إعدادات حسابي | owner | Arabic, light, PC |
| DC-03 | بعد الحفظ | T-024 · إعدادات حسابي | owner | Arabic, light, PC |
| DC-04 | موظف — الاسم واسم المستخدم بس | T-024 · إعدادات حسابي | staff | Arabic, light, PC |
| DC-05 | الوضع الداكن | T-024 · إعدادات حسابي | owner | Arabic, dark, PC |
| DC-06 | English (LTR) | T-024 · إعدادات حسابي | owner | English, light, PC |
| DC-07 | عرض الموبايل | T-024 · إعدادات حسابي | owner | Arabic, light, phone |

## Not covered here

- Resetting someone else's login: [WF-09](WF-09-manage-an-account.md).

## Open questions

None.
