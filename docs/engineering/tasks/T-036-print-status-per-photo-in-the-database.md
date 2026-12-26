# T-036 — Print Status per Photo in the Database

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-003, T-010 |
| Related | T-025 (the print-status action, built on these columns), T-011 (adds photo numbers), T-015 (reads `print_events`) |
| References | PRD 00 D11, D12, D16; PRD 02 D2-9, D2-34, D2-42, D2-43, D2-53; schema.md `entries`, `photo_numbers`, `print_events`, §3; architecture.md §6; TDR-006; TDR-014 |
| Design | — (no screen) |

## WHAT — the problem

Every photo has its own print status (PRD 02 D2-53), but the database that T-003 built holds one status for the whole entry (`entries.print_status`), and a `print_events` row points to an entry (`print_events.entry_id`), so neither can say which photo was printed.

## WHY — why it matters, and why now

- The user asked on 2026-12-25 for a status per photo. schema.md already describes the new columns; the code doesn't have them.
- T-003 (the tables) and T-010 (which writes the status when it saves an entry) are Done, so the change is a task of its own, not a change to them. Asked by the user on 2026-12-25.
- T-025 can't start without it, and T-012, T-013, T-014 and T-015 wait for T-025. Nothing writes a printed status or a print event yet, so it is cheapest now.

## HOW — how we will solve it

### Scope

In:
- One migration, and the models, factories, repository, generated types and tests that name the old columns.
- The ERD images.

Out:
- Marking photos printed, the entry's worked-out status for the screens, and everything the user sees (T-025).

### Data changes

One new migration (schema.md); the migrations of T-003 are not edited:

- `photo_numbers.print_status` added: string, default `not_printed`.
- `entries.print_status` removed.
- `print_events.photo_number_id` (FK → `photo_numbers.id`, restrict on delete) replaces `entry_id`.

### Steps

1. **Migration, up**, in this order: add `photo_numbers.print_status`; copy the status of every entry marked `printed` to its photo numbers; remove `entries.print_status`; replace `print_events.entry_id` with `photo_number_id`. No built code writes to `print_events`, so the table is expected to be empty. If it has rows, the migration **stops with a clear error before changing anything**: a row that names only an entry can't say which photo it was, and history is never dropped silently.
2. **Migration, down:** the old columns come back; an entry becomes `printed` when it has all its photo numbers and all are printed. It stops in the same way when `print_events` has rows.
3. **Models:** `PhotoNumber` gets `print_status` (fillable, default `not_printed`, cast to `PrintStatus`) and `printEvents()`; `Entry` loses `print_status`, and its `printEvents()` goes through its photo numbers; `PrintEvent` gets `photo_number_id` and `photoNumber()` in place of `entry_id` and `entry()`. The PHPDoc properties follow.
4. **`EntryRepository::create()`** no longer writes a print status (T-010 step 11): a new entry has no photo numbers yet, so it is not printed.
5. **Factories:** the `printed()` state moves from `EntryFactory` to `PhotoNumberFactory`; `PrintEventFactory` creates a photo number.
6. **Generated types** (`resources/js/types/generated.d.ts`) regenerated if they change.
7. **ERD:** regenerate `erd.svg` and `erd.png` from the Mermaid block in schema.md, and remove its "out of date" note.
8. **Tests** (Pest): `SchemaTest` (columns and foreign keys), `ModelsTest` (relations, defaults, casts, restrict on delete) and `CreateEntryTest` updated; new tests for the migration: a printed entry gives its status to all its photo numbers, a not-printed one doesn't, it stops and changes nothing when `print_events` has rows, and going down and up again keeps the status.

## Decisions taken while planning

- The user asked on 2026-12-25 for new tasks where the tasks behind a changed spec are already Done.
- The rules come from the answers of 2026-12-25 recorded in PRD 02 D2-53; the columns are recorded in schema.md.
- Technical decision while planning (2026-12-25): the migration stops instead of guessing when `print_events` has rows.
- Technical decision in review (2026-12-27): each direction of the migration runs in one transaction. Laravel doesn't wrap SQLite migrations in one, so a failure halfway left the tables half changed and the next run stopped on a duplicate column. Now nothing is changed and it can be run again — tested.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] The three tables match schema.md after a fresh migration and after migrating an existing database — tested.
- [x] An existing printed status is kept on the entry's photo numbers; the migration can be reversed — tested.
- [x] The migration stops, with nothing changed, when `print_events` has rows — tested.
- [x] Creating an entry (tablet and staff PC) works as before — tested.
- [x] No code reads or writes `entries.print_status` or `print_events.entry_id`.
- [x] `erd.svg` and `erd.png` match schema.md.
- [x] Definition of Done (tasks/README.md) met.
