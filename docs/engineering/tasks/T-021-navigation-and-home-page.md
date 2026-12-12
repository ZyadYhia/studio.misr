# T-021 — App Navigation and Home Page per Role

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-005, T-006 |
| Related | T-017 (permission changes update the menu), T-026 (adds the failed-backup notice to the shell), T-022 (logo in the header) |
| References | PRD 00 D8, D9, D14; PRD 01 D1-23; PRD 03 D3-8, D3-12, D3-23, D3-41 and the permission table; architecture.md §4 (modules and who sees them), §5 ("the UI only hides what the user can't do"); design-system.md §3, DS-11, DS-12, DS-18; TDR-004, TDR-010, TDR-013 |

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
- The app shell for PC screens: navigation menu, user menu (own account settings, language, light/dark, logout).
- The page each role lands on after login.
- Hiding menu items by permission.

Out:
- The screens themselves (their own tasks: T-008 – T-018, T-024).
- The failed-backup notice and its place in the shell (T-026).
- The logo in the header (T-022).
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
3. **User menu:** own account settings (T-024), language switch and light/dark switch (T-005), logout (T-006).
4. **"عميل" account** (D1-23, D3-8): no menu and no user menu except what T-005 / T-010 already give the tablet (language, light/dark). Any other URL redirects to the customer form.
5. **Landing page after login** (D3-41): staff → "waiting for photo number"; studio owner and super admin → printing report; "عميل" → customer form; a later-created role → the first screen in the menu order (step 2's table) that its permissions allow. A user who opens a URL they can't access gets a 403 page in their language (TDR-013), with a way back to their landing page.
6. **Live menu** (T-017): after a role's permissions change, the menu shows the new items on the next reload.
7. Translations for every menu label in `lang/ar` and `lang/en` (TDR-013).
8. Tests: Pest for the landing redirect per role (including a later-created role) and the 403 page; Vitest for the menu showing only allowed items for each role's permission set; Playwright: log in as staff, owner, super admin and "عميل" → each lands on its page and sees only its items.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Landing page per role** (open question 1): staff → "waiting for photo number"; studio owner and super admin → printing report; "عميل" → customer form; a later-created role → the first menu screen its permissions allow. Recorded in PRD 03 D3-41.
- **Menu shape on PC** (open question 2): collapsible sidebar (the starter kit's shadcn/ui sidebar), on the start side, collapsible to icons. Recorded in design-system.md DS-18.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Each role lands on its D3-41 page; a later-created role lands on its first allowed menu screen — tested.
- [ ] The sidebar collapses to icons and sits on the start side in RTL and LTR.
- [ ] Menu items appear only for users with the matching permission — tested per role.
- [ ] "عميل" sees no navigation and can't open any page except the customer form — tested.
- [ ] No link to a removed starter-kit page remains; build passes.
- [ ] Labels translated; RTL / LTR correct.
- [ ] Definition of Done (tasks/README.md) met.
