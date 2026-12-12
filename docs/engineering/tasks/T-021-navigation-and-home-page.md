# T-021 — App Navigation and Home Page per Role

| | |
|---|---|
| Status | To do |
| Depends on | T-005, T-006 |
| References | PRD 00 D8, D9, D14; PRD 01 D1-23; PRD 03 D3-8, D3-12, D3-23 and the permission table; architecture.md §4 (modules and who sees them), §5 ("the UI only hides what the user can't do"); design-system.md §3, DS-11, DS-12; TDR-004, TDR-010, TDR-013 |

## Goal

Every logged-in user lands on the right page after login and sees a navigation menu with exactly the screens their permissions allow. The "عميل" tablet sees no navigation at all.

## Scope

In:
- The app shell for PC screens: navigation menu, user menu (own account settings, language, light/dark, logout).
- The page each role lands on after login.
- Hiding menu items by permission.

Out:
- The screens themselves (their own tasks: T-008 – T-018).
- The logo in the header (T-022).
- The tablet layout and the customer form (T-005, T-010).

## Steps

1. **Start from the starter kit's layout** (TDR-005): keep its shadcn/ui shell, remove every link to pages that were removed (T-006 step 1). RTL-safe classes only (design-system.md §1); icons from lucide-react (DS-12).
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
3. **User menu:** own account settings (T-006 step 7c, T-008 step 5b), language switch and light/dark switch (T-005), logout (T-006).
4. **"عميل" account** (D1-23, D3-8): no menu and no user menu except what T-005 / T-010 already give the tablet (language, light/dark). Any other URL redirects to the customer form.
5. **Landing page after login** per role: answered in open question 1. A user who opens a URL they can't access gets a 403 page in their language (TDR-013), with a way back to their landing page.
6. **Failed-backup notice slot** (T-018): the shell has the place where the notice appears for owner / super admin, as decided in T-018 open question 3.
7. **Live menu** (T-017): after a role's permissions change, the menu shows the new items on the next reload.
8. Translations for every menu label in `lang/ar` and `lang/en` (TDR-013).
9. Tests: Pest for the landing redirect per role and the 403 page; Vitest for the menu showing only allowed items for each role's permission set; Playwright: log in as staff, owner, super admin and "عميل" → each lands on its page and sees only its items.

## Open questions (answer before starting)

1. **Landing page per role:** after login, where does each role go? (e.g. staff → waiting for photo number or search; owner → printing report; super admin → the same as owner.)
2. **Menu shape on PC:** a side menu (the starter kit's sidebar) or a top bar? Staff use the app next to Photoshop, so screen width may matter.

## Acceptance criteria

- [ ] Each role lands on the page decided in open question 1 — tested.
- [ ] Menu items appear only for users with the matching permission — tested per role.
- [ ] "عميل" sees no navigation and can't open any page except the customer form — tested.
- [ ] No link to a removed starter-kit page remains; build passes.
- [ ] Labels translated; RTL / LTR correct.
- [ ] Definition of Done (tasks/README.md) met.
