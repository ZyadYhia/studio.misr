# T-009 — Settings: Photo Number Prefixes

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-004 (reference slice), T-007 |
| Related | T-004 (reference slice), T-007 (live-update test moved here), T-010 and T-011 (use the prefixes) |
| References | PRD 00 D22; PRD 02 D2-16, D2-19, D2-22 – D2-24, D2-26, D2-38 – D2-40; PRD 03 permission table ("Manage system settings"); schema.md `photo_number_prefixes`, `photo_numbers`; TDR-006, TDR-011, TDR-018; architecture.md §4 "Settings", §5, §6 |
| Design | [Settings — photo number prefixes](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Settings) — screen designs canvas, added 2026-12-17. **Every state:** [T-009 · الإعدادات: بادئات رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T009) — screens by task (each state, dark, English, phone width). **In the workflow:** [الحسابات والصلاحيات والإعدادات](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Admin) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The camera's fixed photo-number prefixes can't be managed. PRD 00 D22 and PRD 02 D2-19, D2-22 – D2-26 need a settings screen where the owner keeps several prefixes with at most one default, without changing photo numbers already saved.

## WHY — why it matters, and why now

Staff pick the prefix from this list when they add a photo number (T-010, T-011), so the list must exist and be managed first (PRD 02 D2-22, D2-26).

It comes now in the build order because T-010, T-011 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The studio owner (and super admin) manage the camera photo number prefixes in a settings screen: several prefixes, at most one default, changes never affect photo numbers already saved.

### Scope

In:
- Settings screen section for prefixes: list, add, change, remove, mark default. Built on T-004's reference slice (list), extended with the write actions.

Out:
- Using prefixes when adding photo numbers (T-010 and T-011).

### Data changes

None. Writes `photo_number_prefixes`; `photo_numbers` is never touched (schema.md; TDR-006).

### Steps

1. **Settings screen** (permission "Manage system settings": owner, super admin).
2. **Add** a prefix (D2-19, D2-22): text value, unique.
3. **Change** a prefix value and **remove** a prefix (D2-24). Photo numbers already saved keep their stored `prefix` / `full_number` (TDR-006) — nothing in `photo_numbers` is touched.
4. **Default** (D2-26): at most one prefix is the default; marking one as default unmarks the previous one, in one transaction.
4b. **Who and limits** (D2-38, D2-39): only owner and super admin. **At least one prefix must always exist**: deleting the last prefix is refused (server-side, in the service, with a clear message). The default may be deleted while others exist; then there is no default until a new one is marked, and the dropdown opens with nothing selected.
5. Validation in Form Requests: required and unique only; **no character or format restrictions** (D2-40).
6. Every change logged through `ActivityLogService` ("settings changed", D3-24) and broadcast on the settings channel (T-007) so open screens (settings, and later the photo-number dropdowns) update live.
7. Tests: Pest for add / change / remove / default rules, permission checks, activity rows, broadcast, and that old photo numbers are unchanged after a prefix change or removal; Playwright for managing prefixes, and **(added 2026-12-16, moved from T-007)** the first live-update test: two browser sessions on the prefixes screen — a prefix added in one appears in the other without a reload.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Moved here while building T-007 (2026-12-16, with the user):** T-007's two-browser Playwright test needs a change to broadcast, and the prefixes list has none until this task adds them. T-007 tests that Echo connects and the prefixes page joins the private `settings` channel; this task adds the end-to-end "change in one browser, update in the other" test (step 7).

**Decided while building (2026-12-21, with the user):**
- **First prefix:** the database starts empty, but D2-39 needs one prefix. A `FirstPrefixSeeder` (called from `DatabaseSeeder`) creates **`IMG_` as the default** when the table is empty (PRD 02 D2-48, schema.md).
- **Names:** activity actions `photo_number_prefix.created` / `.updated` / `.deleted` / `.default_set` (TDR-011); one live-update event `PhotoNumberPrefixesChanged`, broadcast as `prefixes.changed` on the `settings` channel (TDR-018).
- **Delete confirmation** uses shadcn/ui's AlertDialog, added with the shadcn CLI (design-system.md DS-32).
- **Editing into a duplicate** is refused; the edit row shows the same «البادئة دي موجودة بالفعل» error under its input (DS-32).
- **Order** stays default first, then A → Z: a prefix marked default moves to the top (DS-32).
- **Empty value text:** «اكتب البادئة» / "Type the prefix" for the server's required rule; the screen itself never sends an empty value (Settings design).
- **Radix packages:** installing `@radix-ui/react-alert-dialog` pulled a newer `@radix-ui/react-dialog` with its own copy of `@radix-ui/react-dismissable-layer`; the other `@radix-ui/*` packages were updated within their ranges and deduped so all share one copy (TDR-001, latest compatible).
- **schema.md** corrected: `is_default` is "at most one default", not "exactly one" (D2-39).
- **Live reloads are async (TDR-018):** found in the review: a live reload (T-007's `useLiveReload`) interrupted a delete still on its way, and the delete was lost. The hook now reloads with `async: true`; the delete dialog also closes when its request is cancelled.
- **Design check (2026-12-21, the user chose to skip the board):** the built screen was compared with the Settings artboard in the screen designs canvas and matches it in every state checked (list, default badge, edit, duplicate on add, delete dialog, last prefix refused, no default, dark, English, phone width). The T-009 board in *screens by task* could not be opened (it needs a claude.ai sign-in in the browser pane), so DoD item 8 is not proven state by state; the exact colour of the no-default warning (amber Tailwind classes) is unconfirmed.
- **Screen split into a folder (PR #24 review, 2026-12-21):** the page lives in `resources/js/pages/settings/photo-number-prefixes/` — `index.tsx` (the page, Inertia name `settings/photo-number-prefixes/index`, as `accounts/index`), `prefix-row.tsx`, `prefix-value.tsx`, `edit-row.tsx`, `add-prefix.tsx`, `delete-prefix-dialog.tsx` and `types.ts`.
- **Test memory:** the full Pest run outgrew PHP's 128 MB default once T-009's classes were added (the architecture tests load every class in `app/`), so `phpunit.xml` sets `memory_limit` to 512M for tests (review of T-009, chosen by the user).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Owner / super admin can add, change, remove prefixes and set the default; staff cannot — tested (`tests/Feature/Settings/PhotoNumberPrefixManagementTest.php`, `tests/e2e/settings.spec.ts`).
- [x] At least one prefix always exists (deleting the last one is refused); at most one default; deleting the default leaves no default until a new one is marked — tested (`PhotoNumberPrefixManagementTest`, `FirstPrefixSeederTest`, page Vitest `resources/js/pages/settings/photo-number-prefixes/__tests__/index.test.tsx`).
- [x] Changing or removing a prefix never changes saved photo numbers — tested (`PhotoNumberPrefixManagementTest`).
- [x] Changes are logged and update open screens live — tested with two browser sessions (Playwright, moved from T-007 on 2026-12-16): activity rows in `PhotoNumberPrefixManagementTest`; `tests/e2e/settings.spec.ts` "a prefix added in one browser appears in another without a reload".
- [x] Definition of Done (tasks/README.md) met — items 1–7 proven (composer check, npm run build, npm run test:e2e all pass on 2026-12-21); item 8 waived by the user: checked against the Settings artboard, not state by state on the T-009 board (see "Design check" above).

## Change log

- **2026-12-16** — Took over the two-browser live-update Playwright test from T-007 (grooming of T-007): T-004's prefixes slice is read-only, so T-009 is the first task with a real change to broadcast (step 7). Specs: TDR-018; T-007 grooming log.
