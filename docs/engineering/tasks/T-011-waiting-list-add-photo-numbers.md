# T-011 — "Waiting for Photo Number" List and Adding Photo Numbers

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-007, T-009, T-010 |
| Related | T-010 (photo numbers on the staff form), T-014 (correcting a photo number) |
| References | PRD 00 D3, D7, D12; PRD 02 D2-1 – D2-3, D2-12 – D2-16, D2-45, D2-19, D2-22 – D2-24, D2-26, D2-39; PRD 03 permission table ("Add photo number"), D3-24; architecture.md §4 "Waiting for photo number", §5, §6; design-system.md DS-24; schema.md `entries`, `photo_numbers`, `photo_number_prefixes`; TDR-006, TDR-011, TDR-018; design-system.md DS-30 (photo number field) |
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

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] Sort dropdown switches newest / oldest first by entry time, default newest first, kept while filtering — tested.

- [ ] List shows every incomplete entry from all days, newest first by default, with name, entry time and last 4 mobile digits — tested.
- [ ] Staff add photo numbers with the prefix dropdown (default selected, or empty with no default); number saved exactly as typed — tested.
- [ ] An entry with several photos stays until all its photo numbers are added, then leaves the list — tested.
- [ ] Duplicate-today warning shown, save still allowed — tested.
- [ ] "عميل" can't open the list or receive its updates — tested.
- [ ] Activity rows and live updates for every photo number added — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-16** — Added the sort dropdown ("الأحدث أولاً" / "الأقدم أولاً", by `entries.created_at`, default newest first) to the list (step 3). Specs: PRD 02 D2-12, D2-45; design-system.md DS-24.

