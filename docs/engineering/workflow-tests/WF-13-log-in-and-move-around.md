# WF-13 — Log in, move around, log out

**تسجيل الدخول والتنقل في النظام والخروج**

| | |
|---|---|
| Category | Login, app frame and system pages (الدخول والإطار العام وصفحات النظام) |
| Workflow board | [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow |
| Who | all |
| Starts when | The login page. |
| Ends when | The user is logged out. |
| References | PRD 00 D21; PRD 03 D3-16 – D3-20, D3-27, D3-41, D3-44 – D3-46; TDR-009; TDR-013; TDR-018; design-system.md DS-2, DS-19 – DS-21, DS-25, DS-27 – DS-29 |

## Goal

Each person logs in, lands on the right page, sees only their screens in their language and theme, and logs out.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-005](../tasks/T-005-ui-foundation.md) | Themes, languages, fonts | Done |
| [T-006](../tasks/T-006-authentication.md) | Login, lockout, sessions | Done |
| [T-007](../tasks/T-007-realtime-foundation.md) | The live connection | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | Menu, landing pages, 403 | Done |
| [T-022](../tasks/T-022-studio-logo.md) | Logo and favicon | Done |
| [T-024](../tasks/T-024-own-account-settings.md) | The account settings item in the user menu | Done |
| [T-032](../tasks/T-032-align-built-screens-with-designs.md) | Login, shell and 403 look | Done |
| [T-033](../tasks/T-033-fix-roles-screen-qa-findings.md) | Sidebar look | Done |
| [T-040](../tasks/T-040-tablet-message-place-and-header-switch-size.md) | The size of the language and theme switches in the tablet header (DC-19) | Done |
| [T-043](../tasks/T-043-alert-text-letter-spacing.md) | The letter spacing of the login alerts (DC-03, DC-04) | Done |
| [T-045](../tasks/T-045-shell-and-field-looks-match-the-designs.md) | The app shell: account button, page name, «Misr Studio» | Done |
| [T-046](../tasks/T-046-menu-icon-theme-name-and-empty-prefix-match-the-designs.md) | The icon of the menu button, and "Theme" in the user menu | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | User | Picks their name, or types the username, and the PIN or password | Their landing page |
| 2 | User | Moves through the menu | Only the screens they may open |
| 3 | User | Changes language and theme from the user menu | The whole app changes and stays so |
| 4 | User | Types an address they may not open | «غير مسموح» with a way back |
| 5 | User | Logs out | The login page; the pages no longer open |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | Each role logs in its own way and lands on its page | PRD 03 D3-16, D3-18, D3-41 | TC-01, TC-02, TC-11, TC-13 |
| AC-2 | Wrong details never tell which part was wrong; 5 wrong tries lock the account for 3 minutes | PRD 03 D3-27; TDR-009 | TC-03, TC-04 |
| AC-3 | The menu and the pages follow the permissions | PRD 03 permission table; DS-25 | TC-05, TC-06, TC-08, TC-09 |
| AC-4 | Language and theme are kept for the user | PRD 00 D21; DS-21 | TC-07 |
| AC-5 | Staff stay logged in; the owner and the super admin are logged out after 30 minutes without use | PRD 03 D3-17, D3-19, D3-45 | TC-12 |
| AC-6 | After logging out nothing opens without a login | TDR-009 | TC-10, TC-11 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | Each role | Test accounts of the four roles | 1. Log in with each | Staff: «في انتظار رقم الصورة». Owner and super admin: «تقرير الطباعة». "عميل": the customer form | PRD 03 D3-41 | Browser |
| TC-02 | Name list | Login page | 1. Open the name list<br>2. Type the super admin's username by hand | Active accounts are listed without the super admin; typing works | PRD 03 D3-16, D3-20 | Browser |
| TC-03 | Wrong details | Login page | 1. A wrong PIN<br>2. An unknown username | The same red alert above the form both times: «بيانات الدخول غير صحيحة» | TDR-009; DS-28 | Browser |
| TC-04 | Lock | `test-lock` | 1. 5 wrong PINs<br>2. The right PIN<br>3. Wait 3 minutes<br>4. The right PIN | The locked alert with the minutes left, also for the right PIN; then it works | PRD 03 D3-27; DS-28 | Browser |
| TC-05 | Menu per role | Each PC role | 1. Compare the menu with the permission table<br>2. Open every item | Exactly the allowed items, in the DS-25 order; each opens | DS-25 | Browser |
| TC-06 | Address not allowed | Staff | 1. Type `/accounts`<br>2. Press the way back | «غير مسموح» inside the app, then the landing page | DS-25 | Browser |
| TC-07 | Language and theme | Staff | 1. English<br>2. Dark<br>3. Reload<br>4. Log out and in | The menu moves to the left; both choices are kept | PRD 00 D21; DS-21 | Browser |
| TC-08 | Collapse and phone | Owner | 1. Collapse the menu<br>2. Phone width<br>3. Open the menu<br>4. Choose an item | Icons only; on the phone the menu opens as a sheet and leads to the page | DS-25, DS-29 | Browser |
| TC-09 | Connection indicator | Staff; Reverb started by this run | 1. Stop Reverb<br>2. Start it | «غير متصل — جاري إعادة الاتصال», then «متصل — التحديث مباشر» | DS-27 | Browser |
| TC-10 | Log out | Any role | 1. Log out<br>2. Browser back<br>3. Type a page address | The login page for every page opened or reloaded | TDR-009 | Browser |
| TC-11 | Next user on the same PC | Owner on the accounts screen | 1. Log out<br>2. Log in as staff | Staff land on their own page, not on the accounts screen | PRD 03 D3-41; TDR-018 | Browser |
| TC-12 | Session length | None | 1. Run T-006 and T-007's tests: 30 minutes without use, staff never, a live update doesn't count | They pass | PRD 03 D3-17, D3-19, D3-45 | Automated test |
| TC-13 | Logo and favicon | Login, sidebar, phone sheet, tablet, light and dark | 1. Look at each | The logo in each place, on its badge in dark; the favicon in the tab | DS-2, DS-19, DS-20 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | الشكل العادي — اختيار الاسم من القائمة | T-006 · T-032 · تسجيل الدخول | owner | Arabic, light, PC |
| DC-02 | كتابة اسم المستخدم — بدل الاختيار من القائمة | T-006 · T-032 · تسجيل الدخول | owner | Arabic, light, PC |
| DC-03 | بيانات غلط — تنبيه أحمر فوق الفورم | T-006 · T-032 · تسجيل الدخول | owner | Arabic, light, PC |
| DC-04 | الحساب موقوف مؤقتًا — بعد 5 محاولات غلط — 3 دقايق (D3-27) | T-006 · T-032 · تسجيل الدخول | owner | Arabic, light, PC |
| DC-05 | الوضع الداكن | T-006 · T-032 · تسجيل الدخول | owner | Arabic, dark, PC |
| DC-06 | English (LTR) | T-006 · T-032 · تسجيل الدخول | owner | English, light, PC |
| DC-07 | عرض الموبايل | T-006 · T-032 · تسجيل الدخول | owner | Arabic, light, phone |
| DC-08 | صاحب الاستوديو — يبدأ من تقرير الطباعة | T-021 · T-032 · التنقل والإطار العام | owner | Arabic, light, PC |
| DC-09 | موظف — يبدأ من «في انتظار رقم الصورة» | T-021 · T-032 · التنقل والإطار العام | staff | Arabic, light, PC |
| DC-10 | مدير النظام — فيه «الأدوار والصلاحيات» | T-021 · T-032 · التنقل والإطار العام | super admin | Arabic, light, PC |
| DC-11 | القائمة مقفولة — أيقونات بس | T-021 · T-032 · التنقل والإطار العام | owner | Arabic, light, PC |
| DC-12 | قائمة المستخدم | T-021 · T-032 · التنقل والإطار العام | staff | Arabic, light, PC |
| DC-13 | غير مسموح (403) — جوه الإطار العادي | T-021 · T-032 · التنقل والإطار العام | staff | Arabic, light, PC |
| DC-14 | الموبايل: القائمة مفتوحة | T-021 · T-032 · التنقل والإطار العام | staff | Arabic, light, phone |
| DC-15 | الوضع الداكن | T-021 · T-032 · التنقل والإطار العام | owner | Arabic, dark, PC |
| DC-16 | English (LTR) | T-021 · T-032 · التنقل والإطار العام | owner | English, light, PC |
| DC-17 | عرض الموبايل | T-021 · T-032 · التنقل والإطار العام | owner | Arabic, light, phone |
| DC-18 | قائمة المستخدم مفتوحة — اختيار اللغة والمظهر (فاتح / داكن / حسب الجهاز) | T-005 · T-032 · المظهر واللغة | owner | Arabic, light, PC |
| DC-19 | التابلت: اللغة والمظهر في الهيدر — حساب «عميل» | T-005 · T-032 · المظهر واللغة | "عميل" | Arabic, light, tablet |
| DC-20 | الوضع الداكن | T-005 · T-032 · المظهر واللغة | owner | Arabic, dark, PC |
| DC-21 | English (LTR) | T-005 · T-032 · المظهر واللغة | owner | English, light, PC |
| DC-22 | عرض الموبايل | T-005 · T-032 · المظهر واللغة | owner | Arabic, light, phone |
| DC-23 | القائمة الجانبية | T-022 · اللوجو | owner | Arabic, light, PC |
| DC-24 | شاشة الدخول | T-022 · اللوجو | owner | Arabic, light, PC |
| DC-25 | التابلت | T-022 · اللوجو | "عميل" | Arabic, light, tablet |
| DC-26 | شاشة الدخول — داكن — فحص اللوجو على الخلفية الداكنة (DS-19) | T-022 · اللوجو | owner | Arabic, dark, PC |
| DC-27 | الوضع الداكن | T-022 · اللوجو | owner | Arabic, dark, PC |
| DC-28 | English (LTR) | T-022 · اللوجو | owner | English, light, PC |
| DC-29 | عرض الموبايل | T-022 · اللوجو | owner | Arabic, light, phone |

## Not covered here

- What the landing pages show: [WF-03](WF-03-add-photo-numbers-from-waiting-list.md) and [WF-07](WF-07-owner-checks-printing-report.md). Here only the page reached, the menu and the frame around it are checked; a landing page not built yet shows «هذه الشاشة قيد التنفيذ» (DS-25).

## Open questions

None.
