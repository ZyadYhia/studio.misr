# PRD 03 — Roles and Permissions

| | |
|---|---|
| Status | v1.1 — business only, all questions settled (2026-12-09); D3-36 – D3-43 added 2026-12-12; D3-44 added 2026-12-15; D3-36 changed and D3-45 added 2026-12-16; D3-46 added 2026-12-19; D3-47 – D3-50 added 2026-12-21; D3-51 – D3-53 added 2026-12-21; D3-54 added 2026-12-21 (T-016); D3-55 – D3-58 added and D3-51 changed 2026-12-21 (T-017) |
| Last updated | 2026-12-22 (D3-54 changed, T-016); 2026-12-21 (D3-55 – D3-58 added and D3-51 changed, T-017; D3-51 – D3-54, T-016; D3-47 – D3-50, T-008) |
| Related | 00, 01, 02 |

## 1. Decided

| # | Decision |
|---|---|
| D3-1 | Roles: **Super admin** (Zyad), **Studio owner**, **Staff** (photographers and people working in the studio), and the **Client (عميل)** account used on the tablet (D3-8). |
| D3-2 | Roles and permissions must be structured so new roles/permissions can be added later. |
| D3-3 | Staff: enter data for customers, add photo numbers, search, copy, mark printed / not printed, see customer mobile, edit within 10 minutes (D3-4), log the tablet in as "عميل" (D3-22). |
| D3-4 | Staff can edit an entry's data only within **10 minutes** of it being saved (e.g. the customer spots a mistake and asks the reception to fix it). After 10 minutes, only the studio owner can edit. |
| D3-5 | Staff can correct a photo number they entered within 10 minutes. |
| D3-6 | Studio owner: can edit any entry data and correct photo numbers at any time, on top of everything staff can do (D3-10). Full list: permission table below. |
| D3-7 | No one deletes entries. |
| D3-8 | **Client (عميل)** user: used on the tablet. Access to the customer form page only; cannot open any other page. |
| D3-9 | **Super admin** can do everything the studio owner can, plus: create roles and permissions, and change the core of the system. The owner cannot do these. |
| D3-10 | **Studio owner** can do everything staff can. |
| D3-11 | Staff accounts are created and disabled by **both** the studio owner and the super admin. |
| D3-12 | Debugging and monitoring tools and system metrics (none in the first version) are visible to the **super admin only**, not to the studio owner. |
| D3-13 | Each staff member should have their own account. In practice the studio may use **one shared account** for all staff (2–3 people); this is accepted. With a shared account, the report and the 10-minute rules apply to that account as a whole, not per person. |
| D3-14 | There can be **more than one studio owner account** (e.g. two or three partners). The super admin or any studio owner can create a new owner account. |
| D3-15 | Staff cannot create any accounts. |
| D3-16 | Login: the user picks their name from a dropdown (or types their username if there is no dropdown), then types a **4-digit PIN**. Super admin and studio owner may use a full password instead (D3-18). |
| D3-17 | **Staff** sessions do not expire: a staff member stays logged in until they log out. |
| D3-18 | **Super admin and studio owner** accounts: **short sessions** (they get logged out after a period), and each of them chooses to log in with a PIN or a full password. |
| D3-19 | Short session length for super admin and studio owner: **30 minutes** without use, then they are logged out. |
| D3-20 | The super admin account does **not** appear in the login dropdown; the super admin types the username by hand. |
| D3-21 | The tablet account is named **"عميل" (Client)** on screen. |
| D3-22 | **Any staff member** can log the tablet in with the "عميل" account. Its session **never expires**: the tablet stays logged in so customers can always enter their data. |
| D3-23 | The edit history is visible to the **studio owner and the super admin** only. Staff cannot see it. |
| D3-24 | The history records **every action**, not only edits: entry created, photo number added / corrected, marked printed / not printed, entry edited, log in / log out, accounts created / disabled, settings changed (e.g. prefixes). Each record keeps as much metadata as possible: who, when, from which device/account, and the old and new values where relevant. |
| D3-25 | The "عميل" account logs in with a **PIN**, like staff. |
| D3-26 | A forgotten staff PIN is reset by the studio owner or the super admin from the accounts screen. |
| D3-27 | After 5 wrong PIN/password attempts on an account, that account is locked for 3 minutes. |
| D3-28 | A forgotten studio owner PIN/password is reset by the super admin. A forgotten super admin PIN/password is reset directly on the server. |
| D3-29 | The **first super admin account** is created by the database **seeder** on install. After logging in, the super admin can change their own password. |
| D3-30 | **Super admin and studio owner choose their own login method** from their account settings: a 4-digit **PIN** or a **password**, then type the new one. That method is the one used at login. |
| D3-31 | **Studio owner accounts can be disabled only by the super admin.** No one else can disable an owner account. |
| D3-32 | The **"عميل" account's PIN** rarely needs a reset; when it does, only the **studio owner or the super admin** can reset it. |
| D3-33 | **Each user edits their own account name and login username** (staff, studio owner, super admin). The **"عميل"** account can't edit anything: customers only enter their data and leave. Usernames stay unique. |
| D3-34 | A **disabled account can be re-enabled** by the same people who can disable it: staff accounts by the studio owner or the super admin; owner accounts by the super admin only. The **super admin can disable and re-enable any account**. |
| D3-35 | The **"عميل" account is created by the database seeder** on install (normally one account). The **super admin or the studio owner** can also create an "عميل" account at any time (e.g. a replacement or a second tablet). |
| D3-36 | **Activity history screen:** newest first, **50 rows per page** with next / previous. Filters: **user**, **action type**, **date or date range** (Cairo days) and **photo number**. An entry (in search results and on the edit screen) has a **"history" link**, shown only to users who may view the history (D3-23), that opens the history filtered to that entry. Decided with the user on 2026-12-12 (T-016). **Changed (2026-12-16):** newest first is the **default**; a **sort dropdown** ("الأحدث أولاً" / "الأقدم أولاً") lets the user switch it, ordered by when the action happened (PRD 02 D2-45). |
| D3-37 | **Creating roles (D3-9) means creating a role and combining the existing permissions** (the ones in the table below). The super admin does **not** create new permissions from the screen; a new permission is added in code together with the feature that checks it. Decided with the user on 2026-12-12 (T-017). |
| D3-38 | **Which roles can be edited:** the super admin can change the permissions of the **studio owner** and **staff** roles and of any role created later. The **"عميل"** role stays fixed to the customer form (D3-8), and the **super admin** role is never edited. Decided with the user on 2026-12-12 (T-017). |
| D3-39 | **Giving a user a role:** a role is chosen on the accounts screen when an account is created or edited. Only the **super admin** can give an account a role created later or change an existing account's role; the studio owner keeps creating staff, owner and "عميل" accounts as in D3-11, D3-14, D3-35. Decided with the user on 2026-12-12 (T-017). |
| D3-40 | **Renaming and removing roles:** a role created later can be **renamed**, and **removed only when no account has it**. The built-in roles (super admin, studio owner, staff, "عميل") can't be renamed or removed. Decided with the user on 2026-12-12 (T-017). |
| D3-41 | **Page after login:** **staff** land on "waiting for photo number"; the **studio owner** and the **super admin** land on the printing report; **"عميل"** lands on the customer form (D3-8). A user with a **role created later** (D3-37) lands on the **first screen in the menu order that their permissions allow**. Decided with the user on 2026-12-12 (T-021). **Added (2026-12-17, T-021):** a built-in role that no longer has the permission for its page also lands on its first allowed menu screen; a user whose permissions open **no** menu screen sees the "not allowed" (403) page without a way back. `/` sends every logged-in user to their landing page (TDR-010, design-system.md DS-25). |
| D3-42 | **Failed-backup notice:** a soft red **banner at the top of every page** for users with the **"See backup status"** permission (studio owner and super admin), while the last backup failed or its upload is still waiting (TDR-016). Decided with the user on 2026-12-12 (T-026). |
| D3-43 | **New permission "See backup status"** (table below): studio owner and super admin. Decided with the user on 2026-12-12 (T-026). |
| D3-44 | **Session length for a role created later** (D3-37): its sessions **never expire**, like staff. Only the **super admin** and **studio owner** have the 30-minute rule (D3-18, D3-19). Decided with the user on 2026-12-15 (T-006). |
| D3-45 | **Live updates don't count as use (added 2026-12-16):** for the 30-minute rule (D3-19), only what the user does counts. A screen that refreshes itself because of a live update (TDR-018) does **not** keep the session alive: a super admin or studio owner who leaves a screen open without touching it is still logged out after 30 minutes. Decided with the user on 2026-12-16 (T-007). |
| D3-46 | **Role shown under the user's name (added 2026-12-19, decided with the user, T-032):** the sidebar footer shows the user's role under their name. Built-in roles show a label in the user's language: «مدير النظام» / "Super admin", «صاحب الاستوديو» / "Studio owner", «موظف» / "Staff", «عميل» / "Client (عميل)". A role created later (D3-37) shows the name the super admin saved for it. **Added (2026-12-19, decided with the user while building T-032):** an account has one chosen role (D3-39); the footer shows that one role, and nothing when the account has none. |
| D3-47 | **"عميل" accounts and accounts with a role created later are managed like staff (added 2026-12-21, decided with the user, T-008):** the studio owner and the super admin can reset their PIN, disable them and re-enable them from the accounts screen, as the Accounts design shows. On the server this is checked with the permission "Create / disable / re-enable staff accounts". |
| D3-48 | **Resetting an owner's login (added 2026-12-21, decided with the user, T-008):** when the super admin resets a studio owner's login (D3-28), they choose a 4-digit **PIN** or a **password**, as when the account is created (D3-18). Staff, "عميل" and accounts with a role created later always get a PIN. |
| D3-49 | **Super admin accounts on the accounts screen (added 2026-12-21, decided with the user, T-008):** super admin accounts are **not listed** for the studio owner, and they have **no actions** on the screen (no reset, disable or re-enable), even for the super admin, so the super admin can't be locked out from the screen. A forgotten super admin PIN/password is still reset on the server (D3-28). D3-34's "any account" means every account except super admin accounts. |
| D3-50 | **A disabled account is logged out (added 2026-12-21, decided with the user, T-008):** an account disabled while it is logged in (e.g. a staff member whose session never expires, D3-17) is logged out on its next request and sent to the login page; it can't log in again until it is re-enabled. |
| D3-51 | **Action types in the activity history (added 2026-12-21, decided with the user, T-016):** the "action type" filter (D3-36) lists the **12 groups** of the [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) design, each covering one or more recorded actions (TDR-011): «إدخال عميل» / "Entry created", «إضافة رقم صورة» / "Photo number added", «تصحيح رقم صورة» / "Photo number corrected", «تعديل بيانات» / "Entry edited", «تمت الطباعة» / "Marked printed", «رجوع لـ «لم تُطبع»» / "Set back to not printed", «تغيير الإعدادات» / "Settings changed" (the four prefix actions), «تسجيل الدخول والخروج» / "Log in and log out" (logged in, logged out), «دخول خاطئ» / "Failed login", «إيقاف مؤقت للحساب» / "Account locked", «فشل النسخ الاحتياطي» / "Backup failed" (copy failed, upload failed) and «الحسابات» / "Accounts" (created, disabled, re-enabled, login reset). The six entry groups are listed from the start; the tasks that record those actions (T-010, T-011, T-014, T-025) put their actions in their group. Each row still shows its own action's name (e.g. «تعطيل حساب»); the group gives the filter and the badge colour. **Changed (2026-12-21, decided with the user, T-017):** a **13th group** «الأدوار والصلاحيات» / "Roles & permissions" covers the role actions (role created, permissions changed, renamed, deleted); an account's role change is in «الحسابات» / "Accounts". The [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) design shows 12 groups; this one is added after them. |
| D3-52 | **Super admin activity in the history (added 2026-12-21, decided with the user, T-016):** the history shows **every** row to the studio owner too, including actions done by a super admin (with name and role). The "user" filter (D3-36) lists every account, active or disabled, then «النظام» / "System" for rows with no user (e.g. a failed backup, a failed login with an unknown name); super admin accounts are listed in it **for the super admin only**, as on the accounts screen (D3-49). |
| D3-53 | **What a history row shows (added 2026-12-21, decided with the user, T-016):** the screen opens on **all dates** (no date filter set). **Time:** the Cairo time, with «النهاردة» / "Today" under it for today and the date (YYYY-MM-DD) for older rows; the details give the full date and time. **Device:** the account's username, with the IP under it; the details give account (name and role), IP and browser (the full user agent). **Subject:** an entry → the customer's name and its photo numbers; an account → its name; a prefix → «بادئات رقم الصورة» / "Photo number prefixes"; rows with no subject → the typed username for a failed login with an unknown name, «الرفع إلى Google Drive» / "Upload to Google Drive" for a failed upload, «النسخة الاحتياطية» / "Backup copy" for a failed backup copy, otherwise —. **Old / new values:** fixed values (role, login method, active, print status, default prefix, failed-login reason) are translated; free text (names, extra info, prefixes, photo numbers, errors) is shown as stored; a value missing on one side shows —; the end of a lock (`locked_until`) is shown in Cairo time. **Empty state:** when no row matches, the table shows one muted line «مفيش نشاط بالفلاتر دي.» / "No activity matches these filters." and the paging reads «عرض 0 من 0» with both buttons disabled. The names of actions and fields the design doesn't name are in `lang/{ar,en}/activity.php`, approved with the user on 2026-12-21. **Added (2026-12-21, decided with the user, T-017):** a role row's subject is the **role's name** (a built-in role translated, a role created later as saved; for a deleted role, the name kept in the row's values). A role's permission lists are shown as the permissions' labels from the Roles design in the user's language, joined with «، » / ", " (field «الصلاحيات» / "Permissions"). Action names: «إنشاء دور» / "Role created", «تغيير صلاحيات دور» / "Role permissions changed", «إعادة تسمية دور» / "Role renamed", «حذف دور» / "Role deleted", «تغيير دور حساب» / "Account role changed". |
| D3-54 | **Invalid history filters (added 2026-12-21, decided with the user, T-016, PR #25 review):** ~~the history never refuses its filters and never shows a filter error (the design has no error state). A "From" day later than the "To" day is **swapped** into a valid range; a filter value that is not valid (unknown or not-a-number user, unknown entry, unknown action type or sort, a date not in `YYYY-MM-DD`, a page below 1) is **ignored**, as if it was not set. The page always shows rows for the filters that remain.~~ **Changed (2026-12-22, decided with the user, T-016, PR #25):** an invalid filter is **left out of the search** and **one error line** says so; the page still shows the rows for the other filters (it is never refused or sent back), and the date fields keep what was typed. **A "From" day later than the "To" day:** both dates are left out and the line under the date fields reads «تاريخ (من) لازم يكون قبل (إلى) أو نفس اليوم.» / "'From' must be on or before 'To'.". **Any other invalid value** (unknown or not-a-number user, unknown entry, unknown action type or sort, a date not in `YYYY-MM-DD`): that filter is left out and the line under the filters reads «فيه فلتر مش صحيح، اتشال من البحث.» / "A filter wasn't valid and was left out.". The range line wins when both apply. A page below 1 opens page 1 without a message. The design has no error state for the filters; these texts were approved by the user. |
| D3-55 | **Permissions a role can be given (added 2026-12-21, decided with the user, T-017):** the roles screen offers the **19 permissions** of the [Roles & permissions](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Roles) design, in its three groups (daily work, management, own account). The five permissions only the super admin has — "Disable / re-enable studio owner accounts", "Create roles and permissions", "Give an account a later-created role / change an account's role", "Change the system core" and "View debugging / monitoring tools" — **can't be given to any role**; the server refuses them too, so D3-9 keeps holding. |
| D3-56 | **Changing an account's role (added 2026-12-21, decided with the user, T-017):** as the Accounts design shows, the super admin changes the role of any account **except super admin and "عميل" accounts**, to **staff, studio owner or a role created later**; the create dialog also lists the roles created later, for the super admin only (always with a PIN, D3-48). A studio owner who logs in with a **password** can't be moved to a PIN-only role (staff or a role created later, D3-18): the change is refused with «الحساب ده بيدخل بكلمة مرور. اعمل له رقم سري الأول.» / "This account logs in with a password. Reset it to a PIN first.", and the super admin resets the login to a PIN first (D3-48). |
| D3-57 | **Role names (added 2026-12-21, decided with the user, T-017):** trimmed, required, at most 255 characters, unique among the roles, and not the same as a built-in role's label in either language (e.g. «موظف», "Staff"). Errors: «اكتب اسم الدور.» / "Type the role name." and «فيه دور بالاسم ده.» / "A role with this name already exists." |
| D3-58 | **Saving a role's permissions (added 2026-12-21, T-017, as the design shows):** the ticks are saved together with the «حفظ الصلاحيات» / "Save permissions" button. A new role starts with no permissions; a user whose role opens no screen sees the "not allowed" page (D3-41). |

## 2. Permission table

✓ = allowed · ✗ = not allowed

| Action | Super admin | Studio owner | Staff | Client / عميل (tablet) |
|---|---|---|---|---|
| Enter customer data | ✓ | ✓ | ✓ | ✓ |
| Add photo number | ✓ | ✓ | ✓ | ✗ |
| Correct photo number (within 10 min, own entry) | ✓ | ✓ | ✓ | ✗ |
| Correct photo number (any time) | ✓ | ✓ | ✗ | ✗ |
| Search and copy | ✓ | ✓ | ✓ | ✗ |
| See customer mobile | ✓ | ✓ | ✓ | ✗ |
| Mark printed / set back to not printed | ✓ | ✓ | ✓ | ✗ |
| Edit entry data (within 10 min of saving) | ✓ | ✓ | ✓ | ✗ |
| Edit entry data (any time) | ✓ | ✓ | ✗ | ✗ |
| View printing report | ✓ | ✓ | ✗ | ✗ |
| Manage system settings (photo number prefixes) | ✓ | ✓ | ✗ | ✗ |
| Create / disable / re-enable staff accounts | ✓ | ✓ | ✗ | ✗ |
| Create studio owner accounts | ✓ | ✓ | ✗ | ✗ |
| Create "عميل" accounts | ✓ | ✓ | ✗ | ✗ |
| Disable / re-enable studio owner accounts | ✓ | ✗ | ✗ | ✗ |
| Change own login method and PIN / password | ✓ | ✓ | ✗ | ✗ |
| Edit own name and username | ✓ | ✓ | ✓ | ✗ |
| Create roles and permissions (combine existing permissions, D3-37) | ✓ | ✗ | ✗ | ✗ |
| Give an account a later-created role / change an account's role (D3-39) | ✓ | ✗ | ✗ | ✗ |
| Change the system core | ✓ | ✗ | ✗ | ✗ |
| View debugging / monitoring tools and system metrics | ✓ | ✗ | ✗ | ✗ |
| View edit history | ✓ | ✓ | ✗ | ✗ |
| See backup status (failed-backup notice, D3-42) | ✓ | ✓ | ✗ | ✗ |
| Log the tablet in as "عميل" | ✓ | ✓ | ✓ | ✗ |
| Delete entries | ✗ | ✗ | ✗ | ✗ |

## 3. Open questions

None. All roles-and-permissions questions are settled.
