# T-021 — Tasks to groom

| | |
|---|---|
| Status | Open — to be done by the user (with `/groom-task T-XXX`) |
| Task | [T-021](../engineering/tasks/T-021-navigation-and-home-page.md) (Done) |
| References | PRD 03 D3-41; TDR-010; architecture.md §4 "Screen URLs"; design-system.md DS-18, DS-25 |
| Written | 2026-12-17 |

T-021 built the PC sidebar, the landing page per role, the placeholder screens, the 403 page and the "عميل" redirect. These tasks were planned before it and still describe parts of the old shell, so each one needs a grooming pass before it is built.

| # | Task | What no longer matches | Decision needed |
|---|---|---|---|
| 1 | [T-010](../engineering/tasks/T-010-customer-entry-form.md) Customer entry form | The form now opens at `/entries/create` (`entries.create`), where T-021 has a placeholder. The page uses the tablet layout when the server sends `navigation.tablet`. "عميل" can reach only the routes in `KeepTabletOnCustomerForm::ALLOWED_ROUTES`. | Check the steps against this. Name the form's save route and add it to the allow-list. |
| 2 | [T-022](../engineering/tasks/T-022-studio-logo.md) Studio logo | Steps 2–3 put the logo in the "PC header" (T-021). There is no header: the logo now sits at the top of the sidebar (`AppLogo` in `app-sidebar.tsx`), and collapses to an icon with it. | Where the logo goes and how it looks when the sidebar is collapsed to icons. |
| 3 | [T-024](../engineering/tasks/T-024-own-account-settings.md) Own account settings | The user-menu link to this screen moved here from T-021 (2026-12-17). The screen has no URL or route name yet, and no label in `lang/*/navigation.php`. | The screen's URL, route name and the menu label (Arabic / English). |
| 4 | [T-026](../engineering/tasks/T-026-failed-backup-notice.md) Failed-backup notice | Step 3 places the banner "at the top of every page in the app shell (T-021)". The shell is now a sidebar plus a content area (`app-sidebar-layout.tsx`). The "عميل" tablet uses its own layout. | Whether the banner spans the content area only or the whole window, and confirm it stays off the tablet layout. |

When a task is groomed, tick it here and record the answers in its file and the specs, as `groom-task` does.

- [ ] T-010
- [ ] T-022
- [x] T-024 — answered while building T-024 (2026-12-23): `/account`, «إعدادات حسابي» / "My account settings" (architecture.md §4, PRD 03 D3-60).
- [ ] T-026
