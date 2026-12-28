# T-011 — "Waiting for Photo Number" List and Adding Photo Numbers

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-007, T-009, T-010 |
| Related | T-010 (photo numbers on the staff form), T-014 (correcting a photo number) |
| References | PRD 00 D3, D7, D12; PRD 02 D2-1 – D2-3, D2-12 – D2-16, D2-45, D2-19, D2-22 – D2-24, D2-26, D2-39, D2-49, D2-50, D2-54; PRD 03 permission table ("Add photo number"), D3-24; architecture.md §4 "Waiting for photo number", §5, §6; design-system.md DS-24; schema.md `entries`, `photo_numbers`, `photo_number_prefixes`; TDR-006, TDR-011, TDR-018; design-system.md DS-30 (photo number field), DS-40 |
| Design | [Waiting for photo number](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Waiting) — screen designs canvas, added 2026-12-17. **Every state:** [T-011 · في انتظار رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T011) — screens by task (each state, dark, English, phone width). **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

After the shoot, a saved entry isn't linked to the camera's photo number. Staff have no list of entries still waiting for a photo number and no way to add one (PRD 02 D2-1, D2-2, D2-12 – D2-15).

## WHY — why it matters, and why now

Search by photo number (the main way staff find a caption, PRD 00 D7, D14) only works once entries have photo numbers; an entry moves to "ready for printing" only when all its photo numbers are added (D2-15).

It comes now in the build order because T-012, T-013, T-014 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

After the shoot, staff find the customer's entry in the "waiting for photo number" list and add its photo number(s). An entry leaves the list only when all its photo numbers are added.

### Scope

In:
- The "waiting for photo number" list (staff, owner, super admin).
- Adding photo numbers to an entry from that list: prefix dropdown (joined prefix + number field, design-system.md DS-30) + number part.
- Duplicate-today warning, activity log, live updates.

Out:
- The "ready for printing" list (T-012).
- Correcting a photo number already added (T-014).

### Data changes

None. Writes `photo_numbers`; reads `entries` and `photo_number_prefixes` (schema.md).

### Steps

1. **Access:** permission "Add photo number" (staff, owner, super admin). The "عميل" account can't open the list and receives none of its broadcasts (TDR-018).
2. **Which entries** (D2-13, D2-15): every entry whose number of `photo_numbers` rows is lower than `photos_expected`, from **all days**. Entries saved without a photo number are never removed from the list and never deleted (PRD 00 D12).
3. **Order and row content** (D2-12, D2-45): newest first (`entries.created_at`) by default. **Added 2026-12-16:** a sort dropdown (DS-24) "الأحدث أولاً" / "الأقدم أولاً" switches the order by `entries.created_at`; the choice is kept while filtering and returns to newest first when the screen is opened again. Each row shows the **name**, the **time it was entered** (Cairo time), and the **last 4 digits of the mobile** when entered. For an entry with several photos, the row also shows how many photo numbers are added out of how many expected (D2-15).
4. **Finding an entry** (D2-2): the list can be filtered by name or mobile.
5. **Adding a photo number** (D2-1, D2-16, D2-19, D2-22, D2-23, D2-26, D2-39): the staff member picks an entry, picks the prefix from a dropdown of the prefixes in settings (opens on the default; with no default it opens empty and a prefix must be picked), then types the number part. The number part is saved exactly as typed (`0045` ≠ `45`). Staff can't type or remove the prefix. Saved to `photo_numbers` with `prefix`, `number`, `full_number` (written once, D2-24) and `assigned_by`.
6. **Several photo numbers** (D2-14, D2-15): an entry with `photos_expected` > 1 takes several photo numbers; they can be added together or one at a time. The entry stays in the list until the count reaches `photos_expected`, then it moves to "ready for printing" (T-012).
7. **Duplicate today** (D2-3): if the full photo number was already used today (Cairo day, architecture.md §5), show a warning (amber status colour, design-system.md §5); saving is still allowed.
8. **Layers** (architecture.md §6): Form Request (validation + permission) → controller → `PhotoNumberService` (contract) → repositories. Adding several numbers runs in one transaction. A photo number can't be added beyond `photos_expected`.
9. **Activity log** (D3-24): "photo number added" through `ActivityLogService`, inside the same transaction.
10. **Live updates** (TDR-018): broadcast after commit on the entries channel, so the waiting list, the ready list and search update on every staff screen. Broadcast errors are caught and logged.
11. Tests: Pest for the list query (all days, order both ways via the sort parameter, default newest first, row content, count), filtering, prefix handling (default / no default), number saved as typed, duplicate-today warning across Cairo day boundaries, the cap at `photos_expected`, moving to "ready" only when complete, permissions ("عميل" refused), activity rows, broadcasts; Vitest for the list and the add-number form; Playwright for: customer saves on the tablet → entry appears live on the staff list → staff adds the number → entry leaves the list.

**Added (2026-12-17, T-021):** the route `/entries/waiting` (name `entries.waiting`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name.

**Added (2026-12-21, T-016):** the action key this task records for an added photo number gets its translation in `lang/ar/activity.php` / `lang/en/activity.php` and is put in the «إضافة رقم صورة» / "Photo number added" group (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016).

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

- **Decided while building (2026-12-25, with the user):** when nobody is waiting and nothing is searched, the list has its own message, not «مفيش نتائج» (PRD 02 D2-54 c, DS-40).
- **Decided while building (2026-12-25, with the user):** «حفظ» is disabled until at least one number is typed (PRD 02 D2-54 d).
- **Decided while building (2026-12-25, with the user):** when someone else added numbers and the ones typed no longer fit, nothing is saved and the dialog stays open with the latest numbers and a message; numbers that still fit are saved (PRD 02 D2-54 e).
- **Decided while building (2026-12-25, with the user):** a failed save shows the customer form's red alert inside the dialog and keeps what was typed (PRD 02 D2-54 f).
- **Decided while building (2026-12-25, with the user):** the line under the name is extra info 1, or extra info 2 when it is empty (PRD 02 D2-54 a).
- **Decided while building (2026-12-25, with the user):** a day of an earlier year shows its year (PRD 02 D2-54 b).
- **Decided while building (2026-12-25, with the user):** the shared Select text size, dark field background and Badge shape stay as they are; they are T-034's differences (DS-40).
- **Decided while building (2026-12-25, with the user):** the live event is `App\Events\PhotoNumbersAdded`, `photo_number.added`, one per save with the entry's ID; the customer form listens to it too (TDR-018).
- **Decided while building (2026-12-25, with the user):** a fault found while testing is fixed here, for every screen: a live reload running at the same moment as a save erased the save's refusal, so the page acted as if it had worked. Live reloads now only read the session (TDR-018).
- **Decided while building (2026-12-26, with the user, review):** the review's findings are fixed: the add dialog has the design's place and shade (DS-40) (changed again on 2026-12-28: in the middle, with every other dialog, DS-41, T-039); a search typed before the sort is answered keeps that sort (PRD 02 D2-45); the toasts have their own test; the search field's delay is one shared hook, `useDelayedSearch`, also used by the activity history.
- **Decided while building (2026-12-27, with the user, review after the rebase on T-037):** the photo numbers saved together for an entry send one `activity.recorded` with all their rows, through `recordMany()`. The waiting list and the customer form save them with one shared method, `App\Services\Concerns\SavesPhotoNumbers` (TDR-018).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Sort dropdown switches newest / oldest first by entry time, default newest first, kept while filtering — tested. *(`WaitingListTest` "sorts by the time entered…"; Vitest "sorts and keeps the search", "keeps a sort that is not answered yet…"; Playwright "a search typed before the sort is answered keeps the sort", "the search and the sort work together…")*

- [x] List shows every incomplete entry from all days, newest first by default, with name, entry time and last 4 mobile digits — tested. *(`WaitingListTest` "holds every entry missing a photo number…", "shows the name, extra info, Cairo time…"; Vitest "the waiting list")*
- [x] Staff add photo numbers with the prefix dropdown (default selected, or empty with no default); number saved exactly as typed — tested. *(`WaitingListTest` "saves the number as typed…", "has no default prefix…"; Vitest "opens on the default prefix…", "asks for a prefix when there is no default")*
- [x] An entry with several photos stays until all its photo numbers are added, then leaves the list — tested. *(`WaitingListTest` "keeps an entry with several photos…"; Playwright "an entry with several photos stays…")*
- [x] Duplicate-today warning shown, save still allowed — tested. *(`WaitingListTest` "gives the full numbers used today…", "saves a number already used today"; Vitest "warns about a number used today…"; Playwright, same test as above)*
- [x] "عميل" can't open the list or receive its updates — tested. *(`WaitingListTest` "keeps "عميل" on the customer form…"; the entries channel tests in `tests/Feature/Broadcasting`)*
- [x] Activity rows and live updates for every photo number added — tested. *(`WaitingListTest` "logs every photo number added", "sends one live update per save…"; Playwright "a customer saved on the tablet appears live…")*
- [x] Definition of Done (tasks/README.md) met. *(all checks passed and the 9 board states matched on 2026-12-26)*

## Change log

- **2026-12-16** — Added the sort dropdown ("الأحدث أولاً" / "الأقدم أولاً", by `entries.created_at`, default newest first) to the list (step 3). Specs: PRD 02 D2-12, D2-45; design-system.md DS-24.
- **2026-12-25** — Building started; decisions taken with the user recorded above. Specs: PRD 02 D2-54; design-system.md DS-40; TDR-018.
- **2026-12-26** — Review: the add dialog was in the middle of the screen over a darker shade, not as designed, although the 9 states had been noted as matching; fixed and compared again.
- **2026-12-26** — Done. Live reloads also only read the session now, for every screen (TDR-018).
- **2026-12-27** — Rebased on T-037; one history event for the photo numbers saved together (TDR-018).
