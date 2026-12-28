# Database Schema

| | |
|---|---|
| Status | v1.0 — all points settled with Zyad (2026-12-11) |
| Engine | SQLite (TDR-006): WAL, busy timeout, foreign keys on, auto-increment integer IDs on every table |
| Time | All timestamps stored in **UTC**; shown and calculated in Egypt time (`Africa/Cairo`), see architecture.md |
| Last updated | 2026-12-29 (what the photo number search reads, T-013); 2026-12-28 (when `entries.version` goes up, T-025); 2026-12-26 (ERD images regenerated, T-036); 2026-12-25 (print status per photo: `photo_numbers.print_status`, `print_events.photo_number_id`, T-036); 2026-12-24 (`copy_made` after an upload-only run, T-026); 2026-12-23 (`system_status.last_backup` `copy_made`, T-026); 2026-12-21 (username format, T-008; `photo_number_prefixes`: at most one default, first prefix, T-009) |

## 1. Tables at a glance

| Table | Purpose | Source |
|---|---|---|
| `users` | All accounts: super admin, owners, staff, "عميل" | PRD 03, TDR-009 |
| `roles`, `permissions`, `model_has_roles`, `model_has_permissions`, `role_has_permissions` | Created by spatie/laravel-permission | TDR-010 |
| `entries` | One set of caption data (mobile, name, extra 1, extra 2) | PRD 01, PRD 02 |
| `photo_numbers` | One row per photo number, linked to an entry | TDR-006, PRD 02 D2-14 |
| `photo_number_prefixes` | Prefixes from settings, one default | PRD 02 D2-19, D2-22, D2-26 |
| `print_events` | Every "printed" / "not printed" action, for the owner report | PRD 00 D16, PRD 02 D2-33, D2-34 |
| `activity_log` | Created by spatie/laravel-activitylog | TDR-011 |
| `system_status` | Small key/value table for system state that must survive restarts (e.g. last backup result) | TDR-016 |
| `sessions`, `cache`, `cache_locks`, `jobs`, `failed_jobs` | Laravel defaults on SQLite | Laravel |

## 2. Tables

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK, auto-increment | TDR-006 |
| `name` | string | Shown in the login dropdown and in the report |
| `username` | string, unique | Typed by the super admin (not in dropdown, PRD 03 D3-20). Saved in lowercase; created on the accounts screen with English letters, digits, `.`, `_`, `-` only (TDR-009, T-008) |
| `pin` | string, nullable | Hashed 4-digit PIN (TDR-009). Exactly one of `pin` / `password` is set: that one is the login method (TDR-009, T-006) |
| `password` | string, nullable | Hashed; only owner / super admin may use a password (PRD 03 D3-18) |
| `locale` | string `ar` / `en`, default `ar` | Each user's language (PRD 00 D21) |
| `theme` | string `light` / `dark`, nullable | Each user's light/dark choice (design-system.md DS-6). `null` = never chose → follow the device's system setting (DS-7) |
| `is_active` | boolean, default true | Disabled accounts can't log in (PRD 03 D3-11) |
| `failed_login_attempts` | integer, default 0 | Wrong PIN/password count; reset to 0 on a successful login and when a 3-minute lock ends (5 new attempts) (TDR-009) |
| `locked_until` | timestamp (UTC), nullable | Set to now + 3 minutes on the 5th wrong attempt; login refused until then (TDR-009) |
| `created_at`, `updated_at` | timestamps | |

Role is assigned through spatie tables, not a column. The login dropdown lists every active user **except those with the super admin role** (no extra column, PRD 03 D3-20).

### `entries`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | |
| `mobile` | string(11), nullable | Egyptian mobile, 010/011/012/015 (PRD 01 D1-13) |
| `name` | text | Arabic letters and spaces, no length limit (PRD 01 D1-6, D1-11) |
| `extra_1` | text, nullable | PRD 01 D1-15 |
| `extra_2` | text, nullable | |
| `photos_expected` | integer, default 1 | Number of photos for this entry; it leaves the waiting list when this many photo numbers exist (PRD 02 D2-15) |
| ~~`print_status`~~ | | **Removed (2026-12-25, T-036):** moved to `photo_numbers.print_status` (PRD 02 D2-53). An entry is **printed** when it has all its photo numbers (count = `photos_expected`) and every one of them is `printed`; this is worked out from the rows, never stored |
| `created_by` | FK → `users.id` | The staff member, or the "عميل" account for tablet entries. No separate "source" column: an entry made by the "عميل" account came from the tablet. |
| `version` | integer, default 1 | Optimistic locking: +1 on every save; a save based on an older version is refused (architecture.md). **Added (2026-12-28, T-025):** adding photo numbers to a saved entry counts as a save (+1 once per save), as does a print status change |
| `created_at`, `updated_at` | timestamps | `created_at` drives the 10-minute staff edit window and "today" lists |

No `deleted_at`: entries are never deleted (PRD 00 D12).

**Different caption per photo** (PRD 01 D1-27): saved as several separate `entries` rows, one per photo (`photos_expected = 1` each), all created in one save inside one transaction. **Same caption for several photos** (D1-26): one row with `photos_expected` = the number of photos.

### `photo_numbers`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | |
| `entry_id` | FK → `entries.id` | |
| `prefix` | string | Prefix text chosen at save time, e.g. `IMG_` (TDR-006) |
| `number` | string | Number part exactly as typed, `0045` ≠ `45` |
| `full_number` | string | `prefix` + `number`, written once, never recomputed |
| `assigned_by` | FK → `users.id` | Drives "same staff member can correct within 10 minutes" (PRD 02 D2-4) |
| `print_status` | string `not_printed` / `printed`, default `not_printed` | Each photo's own print status (PRD 02 D2-9, D2-53). Correcting the number doesn't change it. Added 2026-12-25, T-036 |
| `created_at`, `updated_at` | timestamps | `created_at` drives the 10-minute correction window |

Indexes: `entry_id`; `number` (search). A search that isn't digits only reads `full_number` (added 2026-12-29, T-013, PRD 02 D2-57 b). Note: a "contains" search (`LIKE '%45%'`) cannot use a normal index; fine at studio scale.

### `photo_number_prefixes`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | |
| `value` | string, unique | e.g. `IMG_` |
| `is_default` | boolean | ~~Exactly one default (PRD 02 D2-26)~~ **At most one default** (PRD 02 D2-26, D2-39): after the default is deleted there is none until a new one is marked. Corrected 2026-12-21, T-009 |
| `created_at`, `updated_at` | timestamps | |

Removing a prefix doesn't affect old photo numbers, because each photo number stores its own prefix text (PRD 02 D2-24).

**First row (added 2026-12-21, T-009):** `FirstPrefixSeeder` creates `IMG_` as the default when the table is empty (PRD 02 D2-48).

### `print_events`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | |
| `photo_number_id` | FK → `photo_numbers.id` | The photo (PRD 02 D2-53). ~~`entry_id`~~ **Changed (2026-12-25, T-036):** the entry is reached through the photo number, which is never removed (D2-43) |
| `user_id` | FK → `users.id` | Who did it |
| `action` | string `printed` / `unprinted` | |
| `created_at` | timestamp | When |

One row per photo changed. The owner report counts `printed` rows per user and per period, so it counts photos; reprints count every time (PRD 02 D2-34). **Decided:** the report reads from this dedicated table, not from `activity_log`.

### `system_status`

| Column | Type | Notes |
|---|---|---|
| `id` | integer PK | |
| `key` | string, unique | e.g. `last_backup` |
| `value` | JSON | e.g. `{"status": "failed", "at": "…UTC", "pending_upload": true, "copy_made": true, "error": "…"}`. `copy_made` (added 2026-12-23, T-026): false when that run's copy itself failed, and kept false by a run that only uploads older copies, until a new copy is made; a row without it is read as true (TDR-016) |
| `updated_at` | timestamp | |

Stored in the database (not the cache) so the failed-backup notice for owner / super admin survives a server restart (TDR-016).

## 3. Relationships

### ERD

Rendered image: [erd.svg](erd.svg) · [erd.png](erd.png). The diagram source is the Mermaid block below; regenerate the images when it changes.

```mermaid
erDiagram
    users ||--o{ entries : "creates (created_by)"
    users ||--o{ photo_numbers : "assigns (assigned_by)"
    users ||--o{ print_events : "prints / unprints (user_id)"
    users ||--o{ sessions : "has (user_id)"
    users ||--o{ model_has_roles : "has role"
    roles ||--o{ model_has_roles : "given to"
    roles ||--o{ role_has_permissions : "grants"
    permissions ||--o{ role_has_permissions : "granted by"
    users ||--o{ activity_log : "causes (causer)"
    entries ||--o{ photo_numbers : "has"
    photo_numbers ||--o{ print_events : "has"
    entries ||--o{ activity_log : "is subject of"

    users {
        integer id PK
        string name
        string username UK
        string pin "hashed, nullable"
        string password "hashed, nullable"
        string locale "ar / en"
        string theme "light / dark, nullable"
        boolean is_active
        integer failed_login_attempts
        timestamp locked_until "UTC, nullable"
        timestamp created_at
        timestamp updated_at
    }
    entries {
        integer id PK
        string mobile "nullable"
        text name
        text extra_1 "nullable"
        text extra_2 "nullable"
        integer photos_expected
        integer created_by FK
        integer version
        timestamp created_at
        timestamp updated_at
    }
    photo_numbers {
        integer id PK
        integer entry_id FK
        string prefix
        string number
        string full_number
        integer assigned_by FK
        string print_status "not_printed / printed"
        timestamp created_at
        timestamp updated_at
    }
    print_events {
        integer id PK
        integer photo_number_id FK
        integer user_id FK
        string action "printed / unprinted"
        timestamp created_at
    }
    photo_number_prefixes {
        integer id PK
        string value UK
        boolean is_default
        timestamp created_at
        timestamp updated_at
    }
    system_status {
        integer id PK
        string key UK
        json value
        timestamp updated_at
    }
    roles {
        integer id PK
        string name
        string guard_name
    }
    permissions {
        integer id PK
        string name
        string guard_name
    }
    model_has_roles {
        integer role_id FK
        string model_type
        integer model_id
    }
    role_has_permissions {
        integer permission_id FK
        integer role_id FK
    }
    activity_log {
        integer id PK
        string description
        string subject_type
        integer subject_id
        string causer_type
        integer causer_id
        json properties "old / new values, IP, user agent, role, device"
        timestamp created_at
    }
    sessions {
        string id PK
        integer user_id FK "nullable"
        text payload
        integer last_activity
    }
```

`photo_number_prefixes` and `system_status` have no foreign keys: each photo number stores its own copy of the prefix text (TDR-006), and `system_status` is standalone. spatie tables (`roles`, `permissions`, `model_has_roles`, `role_has_permissions`, `model_has_permissions`, `activity_log`) are created by their packages; only their main columns are shown.

### Relationship table

| From | To | Type | Foreign key | Meaning |
|---|---|---|---|---|
| `users` | `entries` | one-to-many | `entries.created_by` → `users.id` | Who created the entry (staff member, or "عميل" for the tablet) |
| `users` | `photo_numbers` | one-to-many | `photo_numbers.assigned_by` → `users.id` | Who added the photo number (10-minute correction rule) |
| `users` | `print_events` | one-to-many | `print_events.user_id` → `users.id` | Who marked printed / not printed (owner report) |
| `users` | `sessions` | one-to-many | `sessions.user_id` → `users.id` | Logged-in sessions per user |
| `users` | `roles` | many-to-many | via `model_has_roles` | Role of each user (spatie) |
| `roles` | `permissions` | many-to-many | via `role_has_permissions` | Permissions per role (spatie) |
| `users` | `activity_log` | one-to-many (polymorphic) | `activity_log.causer_type` + `causer_id` | Who did the logged action |
| `entries` | `photo_numbers` | one-to-many | `photo_numbers.entry_id` → `entries.id` | One entry can have several photo numbers (same caption) |
| `photo_numbers` | `print_events` | one-to-many | `print_events.photo_number_id` → `photo_numbers.id` | Every printing / un-printing of the photo |
| `entries` | `activity_log` | one-to-many (polymorphic) | `activity_log.subject_type` + `subject_id` | History of the entry |

**On delete:** every foreign key is `RESTRICT`. Entries are never deleted (PRD 00 D12) and users are disabled, not deleted (PRD 03 D3-11), so no cascade is needed.

## 4. Open questions

None. Schema is settled.
