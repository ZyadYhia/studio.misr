# T-033 — Fix the Roles Screen QA Findings

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-008, T-009, T-016, T-017 |
| Related | T-032 (built screens match their designs, before the accounts, activity and roles screens were built) |
| References | PRD 03 D3-40, D3-57, D3-58; architecture.md §4 "Roles & permissions", §6; design-system.md §1, §5, DS-11, DS-26, DS-34; TDR-004, TDR-006, TDR-013, TDR-014 |
| Design | [Roles & permissions](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Roles) · [Accounts](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Accounts) · [Activity history](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Activity) · [Settings](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Settings) — screen designs canvas. **Every state:** [T-017 · الأدوار والصلاحيات](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T017) — screens by task. **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow. The designs exist already and don't change: this task makes the built screens match them (design-system.md DS-26, DS-31). The long role name has no frame; how it shows is decided in DS-34. |

## WHAT — the problem

The roles & permissions feature (T-017) differs from what was agreed. The browser QA of T-017 on 2026-12-22 (`main` @ `7d4eac9`, 52 cases, 10 failed) found:

| # | Finding | Expected |
|---|---|---|
| B1 (Major) | A role name that differs from another only in letter case is accepted, when creating and when renaming: `E2E-ROLE-QA-1` beside `e2e-role-qa-1`, and `STAFF` although "Staff" is refused. Seen 4 of 4 times. | Refused with «فيه دور بالاسم ده.» (PRD 03 D3-57) |
| B2 (Major) | Unticked permission checkboxes can hardly be seen: the border's contrast with the card is 1.22 : 1 in dark and 1.23 : 1 in light. | Clearly visible, as in the T017 board (DS-34) |
| b3 (Minor) | At 1280 px in Arabic, «حفظ الصلاحيات» drops under the hint, on the start side. It is right from 1366 px. | On one line with the hint, at the end side (T017 board, "دور «موظف»") |
| b4 (Minor) | The shield icon has no check mark, in the roles list and on the «الدور» button of the accounts screen. | The shield with a check mark, as in both designs and the sidebar |
| b5 (Minor) | A role name that is one word of 60 characters or more runs out of the list and the card, and moves the delete dialog's buttons outside the dialog. With 255 characters they are off the screen and can't be clicked. | The name wraps and the buttons stay inside (DS-34) |
| b6 (Minor) | Small differences: page title 600 instead of 700, and 24 px instead of 20 px on a phone; role card title 16 px instead of 18 px; the chosen role's red marker inside the row instead of on the card's edge; «إنشاء دور» at the top of the title block instead of the bottom; the delete warning icon in a circle instead of a rounded square. | As the Roles design (DS-34) |

Parts of b6 are also on the accounts screen (title, main button, disable dialog icon), the activity history (title) and the settings screen (title size on a phone, prefix delete dialog icon).

## WHY — why it matters, and why now

- Two roles with names that look the same make it easy to give an account the wrong permissions (B1).
- In dark mode the super admin can't easily see which permissions are off (B2).
- A built screen that doesn't match its design gets a new task (DS-26). T-017 is already merged, so its QA findings are fixed here.
- T-032 aligned the screens that existed on 2026-12-19; the screens here were built or changed after it.

The findings are fixed in one task because the user asked for that on 2026-12-22.

## HOW — how we will solve it

### Scope

In:
- B1 – b6 on the roles screen.
- A long role name on the accounts screen (role column, role choice) and in the activity history (table, details) — added while building, see Decisions.
- The shield icon on the accounts screen (b4).
- The active menu item's icon in dark, in the sidebar — added in review, see Decisions.
- The sidebar's look beside the design, and an end-to-end test that failed now and then — added in QA, see Decisions.
- "database is locked" when two devices save at the same moment — added in review, see Decisions.
- The page title, main button position and warning icon on the accounts, activity history and settings screens, where they have the same difference (b6, DS-34).

Out:
- Dialogs' position on the screen, their overlay colour and their title size: shared parts, not in the QA findings.
- Font size of buttons: 16 px on PC is a design-system rule (DS-11).
- A warning about unsaved ticks: decided that there is none (PRD 03 D3-58).

### Data changes

None. No column or index changes; the check is in the validation.

### Steps

1. **Letter case (B1, D3-57)**, in `app/Http/Requests/Roles/Concerns/ValidatesRoleName.php`, used by both `StoreRoleRequest` and `RenameRoleRequest`:
   - compare the name with the other roles' names and with the built-in labels after `mb_strtolower` on both sides; the built-in keys (`staff`, …) stay refused, as they are role names;
   - compare in PHP, not with SQLite's `lower()`, which only changes English letters; the names come through the role repository (architecture.md §6);
   - a role being renamed is not compared with itself;
   - save the name as typed (trimmed), not in lower case;
   - keep the current messages, «فيه دور بالاسم ده.» and «الاسم طويل أوي.».
2. **Checkbox (B2, DS-34):** in `resources/js/components/ui/checkbox.tsx`, the unticked border uses `border-muted-foreground` instead of `border-input`. Ticked, focus, invalid and disabled states stay. Only the permissions card uses this component today.
3. **Save row (b3, DS-34):** in `pages/roles/permissions-card.tsx`, the hint becomes `text-xs`. The row may still wrap where the design does (English at 1280 px, phone).
4. **Shield icon (b4):** lucide `ShieldCheck` instead of `Shield` in `pages/roles/role-list.tsx` and on the «الدور» button in `pages/accounts/index.tsx`.
5. **Long names (b5, DS-34):** in the roles list, the card title and the delete dialog title, let the text shrink and break inside a long word (`min-w-0`, `wrap-anywhere`), so the dialog's grid is never wider than the dialog.
6. **Roles screen look (b6):** card title `text-lg`; the chosen role's marker on the card's edge, with logical classes so it works in RTL and LTR.
7. **Shared look (b6, DS-34):**
   - page title `text-xl md:text-2xl font-bold` on roles, accounts and activity history, and in `layouts/settings/layout.tsx`;
   - the title row of roles and accounts aligned to the bottom (`items-end`);
   - the warning icon box `size-8 rounded-md` in `delete-role-dialog.tsx`, the accounts disable dialog and `delete-prefix-dialog.tsx`.
8. **Tests** (TDR-014):
   - Pest (`RolesTest`, "validates the name"): another role's name in a different case, an accented name in a different case (`ÉQUIPE` / `équipe`), a built-in label in a different case (`STAFF`), the same for renaming; a role can change only the case of its own name; the name is saved as typed.
   - Vitest (roles): the hint, the shield icon and the wrapping classes are not tested by class name; the existing tests keep passing.
   - Playwright (`roles.spec.ts`): with a role whose name is one 255-character word, the delete dialog's confirm button is inside the screen and deletes the role; at 1280 px in Arabic the save button is on the same line as the hint.
9. **Look at every changed screen** beside its design: Arabic and English, light and dark, 1280 px and 390 px (DoD 8).

## Decisions taken while planning

All decided with the user on 2026-12-22:

- **Letter case:** names that differ only in letter case are duplicates — PRD 03 D3-57.
- **Over 255 characters:** any clear message in the user's language under the field; the built «الاسم طويل أوي.» / "The name is too long." is kept — PRD 03 D3-57.
- **Unsaved ticks:** lost without a message when another role is opened (already built this way) — PRD 03 D3-58.
- **Unticked checkbox:** `--muted-foreground` border, for checkboxes only — DS-34.
- **Same differences on other screens:** fixed there too — DS-34.
- **Hint size:** 12 px (`text-xs`) — DS-34.
- **Long role name:** wraps, never cut — DS-34.
- **One task** for all the findings.

**Decided while building (2026-12-22, with the user):**

- **Long role name on other screens** (step 5): the role choice on the accounts screen and the activity history also ran off the screen with a one-word long name, so they are fixed here too — DS-34. The role choice's box grows with the name.
- **Locked ticked checkbox** (found in review): the built app shows it in faded red, the designs showed grey. Faded red stays, as a general rule for every design; the three design canvases were changed to match — DS-34.
- **Icon of the chosen role and of the active menu item in dark** (found in review): `brand-400`, as the designs show, instead of `--primary` — DS-29.
- **"database is locked"** (found in review, older than this task): when two devices saved at the same moment, one could fail at once; it also made the end-to-end tests fail now and then. Transactions now take the write lock when they start — TDR-006; tested in `BaseConfigurationTest`.
- **Sidebar beside the design** (found in QA, older than this task): the marker of the active item, the row height, icon size, text weight, spacing, the lines under the header and above the footer, and the collapsed width now match the T017 frames; the small line under the chosen role is semi-bold, as in the design — DS-29.
- **End-to-end test "an open history shows a new action live"** (found in QA): it failed 2 of 5 times, because the history reloads 1 second after the last new row (TDR-018) and the other tests kept adding rows. The test now looks at the logins only (so other rows don't push the login off the page) and waits up to 60 seconds for the reload; the app's behaviour doesn't change.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] A role can't be created or renamed to a name that differs from another role's, or from a built-in role's label, only in letter case; the message is «فيه دور بالاسم ده.» / "A role with this name already exists." — tested. *(RolesTest "validates the name", "refuses a new name that differs only in letter case")*
- [x] A role can change the letter case of its own name, and names are saved as typed — tested. *(RolesTest "changes only the letter case of a role's own name", "saves the name as typed")*
- [x] Unticked checkboxes have a contrast of at least 3 : 1 with the card, in light and dark. *(measured on the local site: 4.76 : 1 light, 6.78 : 1 dark; the locked roles' disabled boxes stay at half opacity)*
- [x] At 1280 px in Arabic, the hint and «حفظ الصلاحيات» are on one line — tested. *(e2e roles.spec.ts)*
- [x] A role with a one-word name of 255 characters stays inside the list, the card and the delete dialog, and can be deleted — tested. *(e2e roles.spec.ts, also the accounts role choice and the activity history)*
- [x] The shield with a check mark is on the built-in roles and on «الدور». *(checked on the local site)*
- [x] Page titles, main buttons and warning icons on the roles, accounts, activity history and settings screens match their designs, on PC and phone width. *(measured on the local site at 1280 px and 390 px)*
- [x] Every T017 board state matches its frame, except the parts listed under "Out". *(all nine frames compared with the built screen, after the two decisions made in review; the sidebar measured against the frame after QA)*
- [x] Definition of Done (tasks/README.md) met. *(every step of composer check, npm run build, and Playwright six times in a row pass)*
