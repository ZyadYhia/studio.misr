# T-021 — App Navigation and Home Page per Role

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-005, T-006 |
| Related | T-017 (permission changes update the menu), T-026 (adds the failed-backup notice to the shell), T-022 (logo in the header); T-032 (design gaps found 2026-12-19) |
| References | PRD 00 D8, D9, D14; PRD 01 D1-23; PRD 03 D3-8, D3-12, D3-23, D3-41 and the permission table; architecture.md §4 (modules and who sees them), §5 ("the UI only hides what the user can't do"); design-system.md §3, DS-11, DS-12, DS-18; TDR-004, TDR-010, TDR-013 |
| Design | [Full prototype: shell, sidebar per role, user menu](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Not allowed (403)](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages) — screen designs canvas, added 2026-12-17. **Every state:** [T-021 · T-031 · التنقل والإطار العام](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T021) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Logged-in users have no navigation built from the specs: no menu that shows only the screens their permissions allow, and no decided landing page per role. The starter kit's layout still links to pages removed in T-006 (PRD 03 permission table; architecture.md §4).

## WHY — why it matters, and why now

Users can only reach the screens built in the feature tasks through this menu, and showing a screen a user can't use breaks architecture.md §5 ("the UI only hides what the user can't do").

It comes now in the build order because T-022, T-026 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Every logged-in user lands on the right page after login and sees a navigation menu with exactly the screens their permissions allow. The "عميل" tablet sees no navigation at all.

### Scope

In:
- The app shell for PC screens: navigation menu, user menu (~~own account settings,~~ language, light/dark, logout).
- **Added (2026-12-17):** a route and placeholder page per menu screen (architecture.md §4 "Screen URLs"), and the 403 page.
- The page each role lands on after login.
- Hiding menu items by permission.

Out:
- The screens themselves (their own tasks: T-008 – T-018, T-024).
- The failed-backup notice and its place in the shell (T-026).
- The logo in the header (T-022).
- **Added (2026-12-17):** the user-menu link to own account settings (moved to T-024).
- The tablet layout and the customer form (T-005, T-010).

### Data changes

None.

### Steps

1. **Start from the starter kit's layout** (TDR-005): keep its shadcn/ui **sidebar** shell (DS-18: on the start side, collapsible to icons), remove every link to pages that were removed (T-006 step 1). RTL-safe classes only (design-system.md §1); icons from lucide-react (DS-12).
2. **Menu items by permission, never by role name** (TDR-010), each shown only when the user has the permission that opens the screen:

   | Item | Permission (PRD 03) | Task |
   |---|---|---|
   | Customer entry form | Enter customer data | T-010 |
   | Waiting for photo number | Add photo number | T-011 |
   | Ready for printing | Mark printed / set back to not printed | T-012 |
   | Search | Search and copy | T-013 |
   | Printing report | View printing report | T-015 |
   | Activity history | View edit history | T-016 |
   | Settings (prefixes) | Manage system settings | T-009 |
   | Accounts | Create / disable / re-enable staff accounts | T-008 |
   | Roles & permissions | Create roles and permissions | T-017 |

   The server still checks every request (architecture.md §5); hiding is only for the UI.
3. **User menu:** ~~own account settings (T-024),~~ language switch and light/dark switch (T-005), logout (T-006).
4. **"عميل" account** (D1-23, D3-8): no menu and no user menu except what T-005 / T-010 already give the tablet (language, light/dark). Any other URL redirects to the customer form.
5. **Landing page after login** (D3-41): staff → "waiting for photo number"; studio owner and super admin → printing report; "عميل" → customer form; a later-created role → the first screen in the menu order (step 2's table) that its permissions allow. A user who opens a URL they can't access gets a 403 page in their language (TDR-013), with a way back to their landing page.
6. **Live menu** (T-017): after a role's permissions change, the menu shows the new items on the next reload.
7. Translations for every menu label in `lang/ar` and `lang/en` (TDR-013).
8. Tests: Pest for the landing redirect per role (including a later-created role) and the 403 page; Vitest for the menu showing only allowed items for each role's permission set; Playwright: log in as staff, owner, super admin and "عميل" → each lands on its page and sees only its items.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Landing page per role** (open question 1): staff → "waiting for photo number"; studio owner and super admin → printing report; "عميل" → customer form; a later-created role → the first menu screen its permissions allow. Recorded in PRD 03 D3-41.
- **Menu shape on PC** (open question 2): collapsible sidebar (the starter kit's shadcn/ui sidebar), on the start side, collapsible to icons. Recorded in design-system.md DS-18.

**Decided while building (2026-12-17, with the user):**

- **Screens not built yet** (steps 2, 5): T-021 registers every menu screen's route (URL, name, permission check) with a placeholder page showing the screen's title and «هذه الشاشة قيد التنفيذ» / "This screen is not ready yet."; each feature task replaces its placeholder and keeps the URL. URLs and route names in architecture.md §4 "Screen URLs"; texts in design-system.md DS-25. The existing `/settings/photo-number-prefixes` page is used as is.
- **"عميل" check** (step 4): the fixed built-in role `Role::Client` is checked by name — a second exception to TDR-010, recorded there.
- **Own account settings link** (step 3): not added here; it moves to T-024, which builds the screen (T-024 updated).
- **Starter-kit leftovers** (step 1): `/` redirects a logged-in user to their landing page and a guest to login; the welcome page, `/dashboard`, the top-header layout, the sidebar footer links and the "Platform" label are removed; after login Fortify sends each user to their landing page.
- **Menu labels and groups** (steps 2, 7): two groups, «العمل اليومي» and «الإدارة», labels as in design-system.md DS-25; the menu order is the same order.
- **Landing rule** (step 5): built-in roles by name, as D3-41 lists them; any other role, or a built-in role without its mapped screen's permission, → its first allowed menu screen. A third TDR-010 exception, recorded there.
- **"عميل" allow-list** (step 4): a middleware lets "عميل" reach only `entries.create`, `logout` and `preferences.theme.update`; every other URL redirects to `/entries/create`. T-010 adds its save route to the list (T-010 updated).
- **No screen at all** (step 5): a user whose permissions open no menu screen sees the 403 page without the back button after login and at `/` (DS-25).
- **Icons** (step 1): lucide-react icons per item, listed in DS-25.
- **"عميل" and a URL that matches no page** (step 4): a fallback route, so "عميل" is sent to the form there too; everyone else gets a 404.
- **Placeholder permission check**: Laravel's `can:` route middleware on the placeholder routes; each feature task moves it into its Form Request (architecture.md §4).
- **Screen-reader text**: the starter sidebar's hidden English text is translated, texts in DS-25.
- **Test accounts**: `DatabaseSeeder` gets two local / CI test accounts for Playwright, `test-admin` (super admin, password) and `test-tablet` ("عميل", PIN), next to the T-006 ones (TDR-009).
- **403 page** (step 5): an Inertia page inside the app shell, text in DS-25, with a button to the user's landing page; "عميل" is redirected to the form instead.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [x] Each role lands on its D3-41 page; a later-created role lands on its first allowed menu screen — tested (`tests/Feature/Navigation/NavigationTest.php` "landing page"; `tests/e2e/navigation.spec.ts`).
- [x] The sidebar collapses to icons and sits on the start side in RTL and LTR (`tests/e2e/navigation.spec.ts`: start side and collapse in Arabic, left side in English).
- [x] Menu items appear only for users with the matching permission — tested per role (Pest "menu" and "screens", Vitest `nav-main.test.tsx`, Playwright per role).
- [x] "عميل" sees no navigation and can't open any page except the customer form — tested (Pest "عميل tablet account", including a URL that matches no page; Playwright).
- [x] No link to a removed starter-kit page remains; build passes (welcome, dashboard, header layout and footer links removed; `npm run build`).
- [x] Labels translated; RTL / LTR correct (`lang/*/navigation.php`; Vitest Arabic labels and collapse button; Playwright RTL / LTR).
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` pass (2026-12-17).
