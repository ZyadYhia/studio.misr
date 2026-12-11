# PRD 03 — Roles and Permissions

| | |
|---|---|
| Status | v1.0 — business only, all questions settled (2026-12-09) |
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
| Create roles and permissions | ✓ | ✗ | ✗ | ✗ |
| Change the system core | ✓ | ✗ | ✗ | ✗ |
| View debugging / monitoring tools and system metrics | ✓ | ✗ | ✗ | ✗ |
| View edit history | ✓ | ✓ | ✗ | ✗ |
| Log the tablet in as "عميل" | ✓ | ✓ | ✓ | ✗ |
| Delete entries | ✗ | ✗ | ✗ | ✗ |

## 3. Open questions

None. All roles-and-permissions questions are settled.
