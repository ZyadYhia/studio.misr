# TDR-006 — Database

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |
| Last updated | 2026-12-29 (a number typed with its prefix, names without hamzas, T-013) |

## Context

One studio, 2 PCs + 1 tablet writing (PRD 00). Data is never deleted (PRD 00 D12). Photo numbers have a prefix chosen from settings plus a typed number part, and the full number is fixed once saved (PRD 02 D2-16, D2-19, D2-22–D2-24). Search on photo number is a "contains" match that ignores the prefix (D2-25).

## Decision

- **Engine: SQLite**, latest compatible version (TDR-001).
- **Photo number is stored in three columns:**
  - `prefix` — the prefix chosen from settings at save time (e.g. `IMG_`),
  - `number` — the number part exactly as typed (e.g. `0045`; `0045` ≠ `45`),
  - `full_number` — `prefix` + `number`, written at save time and never recomputed, so later prefix changes in settings don't touch old entries.
- Search by photo number matches inside `number` (contains), so the prefix is ignored (PRD 02 D2-25). **Added (2026-12-29, T-013, PRD 02 D2-57):** text that isn't digits only is matched inside `full_number`. A name is compared with its hamzas, ة, ى and vowel marks made the same on both sides, inside the query; no column is added.
- **Photo numbers live in their own table**, one row per photo number, linked to its entry. One entry (one set of caption data) can have several photo numbers (PRD 02 D2-14). The three photo number columns above belong to this table.
- **Primary keys: auto-increment integer IDs on every table.** No UUIDs. (UUIDs were considered for large tables, but in SQLite an integer key is smaller and faster and holds far more rows than the studio will ever write.)
- **SQLite settings:** WAL journal mode (readers don't block the writer), a busy timeout (a write waits briefly instead of failing when another write is in progress), and foreign keys turned on. The busy timeout is **5000 ms** (`DB_BUSY_TIMEOUT`, set in `config/database.php`; T-001, 2026-12-13). **Added (2026-12-22, decided with the user, T-033):** a transaction takes the write lock when it starts (`transaction_mode` = `IMMEDIATE`, in `config/database.php`). With SQLite's default (`DEFERRED`), a transaction that reads first and then writes fails at once with "database is locked", without waiting for the busy timeout, when another device saved in between.
- **Where the SQLite file lives:**
  - **Studio host (Docker/Sail):** in a **Docker named volume**, never in a Windows folder (avoids slow I/O and file-locking problems through WSL2).
  - **Development (Herd):** a normal SQLite file inside the repo (Laravel's default `database/` folder). The file is not committed to git.
- **No "visit" grouping.** When a customer chooses a different caption per photo, each photo's entry is stored on its own, with no link between them.

## Open points

None.
