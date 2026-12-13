# T-003 — Database Schema: Migrations, Models, Factories

| | |
|---|---|
| Status | In progress |
| Type | Feature — foundation |
| Depends on | T-001 |
| Related | T-004 (seeds the spatie tables created here) |
| References | schema.md (all sections), TDR-006, TDR-009, TDR-010, TDR-011, TDR-016; architecture.md §2 (Database), §5 (Time: stored in UTC), §6 (models stay below the service layer) |

## WHAT — the problem

The tables, columns and relationships in `schema.md` don't exist in the database yet, and the starter kit's `users` table still has columns (email-based) that schema.md doesn't list (TDR-009).

## WHY — why it matters, and why now

Every feature reads or writes these tables. Building the whole schema once, exactly as schema.md describes, keeps the database and its ERD in step and gives later tasks models and factories to test with (schema.md; TDR-006).

It comes now in the build order because T-004, T-018 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The full database from `schema.md` exists as migrations, with an Eloquent model and a factory for each project table, and the ERD in `schema.md` matches the database exactly.

### Scope

In:
- Project tables: `users` changes, `entries`, `photo_numbers`, `photo_number_prefixes`, `print_events`, `system_status`.
- Package tables: spatie/laravel-permission and spatie/laravel-activitylog migrations (packages installed here so their tables exist; their configuration is in T-004).
- Models, relationships, casts, factories.

Out:
- Services, repositories, business rules (T-004 and feature tasks).
- Seeding roles/permissions (T-004).

### Data changes

All of schema.md: `users` changes (step 1), `entries`, `photo_numbers`, `photo_number_prefixes`, `print_events`, `system_status`, the spatie/laravel-permission and spatie/laravel-activitylog tables; `password_reset_tokens` dropped. All foreign keys `RESTRICT` (schema.md §3).

### Steps

1. **`users`** (starter kit table) — adjust to schema.md: `username` (unique), `pin` (hashed, nullable), `password` (hashed, nullable), `locale` (`ar` / `en`, default `ar`), `theme` (`light` / `dark`, nullable = follow device), `is_active` (default true), `failed_login_attempts` (default 0), `locked_until` (nullable). Remove the columns schema.md doesn't list (`email`, `email_verified_at`, `remember_token` if unused, etc.), since there is no email (TDR-009). The starter kit's email-based login stops working here; it is replaced by the PIN login in the authentication task. Until then, tests log in with `actingAs()`.
2. **`entries`**: `mobile` (nullable, 11), `name` (text), `extra_1`, `extra_2` (text, nullable), `photos_expected` (default 1), `print_status` (`not_printed` / `printed`, default `not_printed`), `created_by` (FK users), `version` (default 1), timestamps. No soft deletes.
3. **`photo_numbers`**: `entry_id` (FK), `prefix`, `number`, `full_number`, `assigned_by` (FK users), timestamps. Index on `entry_id` and `number`.
4. **`photo_number_prefixes`**: `value` (unique), `is_default`, timestamps.
5. **`print_events`**: `entry_id` (FK), `user_id` (FK), `action` (`printed` / `unprinted`), `created_at`.
6. **`system_status`**: `key` (unique), `value` (JSON), `updated_at`.
7. All foreign keys **`RESTRICT`** on delete (schema.md §3).
7b. Drop the starter kit's **`password_reset_tokens`** table: password reset by email is turned off (TDR-009) and the table isn't in schema.md.
8. Install **spatie/laravel-permission** and **spatie/laravel-activitylog** (latest compatible) and publish/run their migrations.
9. Models with relationships exactly as in schema.md's relationship table; casts for booleans, JSON, timestamps; enum-like columns backed by PHP enums (`PrintStatus`, `PrintAction`, `Theme`, `Locale`).
10. Factories for every project model.
11. Tests (Pest): migrations run from scratch; each relationship works; deleting a referenced row is refused (RESTRICT); defaults are correct.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

**Decided while building (2026-12-13, with Zyad):** removing the `users` columns schema.md doesn't list (email, two-factor columns, the passkeys table) breaks the starter kit's code that still uses them, and Larastan `max` fails on it. So **T-006 step 1 ("Trim Fortify") moved into this task**: registration, password reset by email, email verification, two-factor, passkeys and the profile / security / delete-account settings pages are removed here (TDR-009), with their routes, pages, components and tests. Until T-006 adds the PIN login, Fortify's login uses **username + password**. The appearance page stays for T-005.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] `php artisan migrate:fresh` builds every table and column in schema.md, nothing more, nothing less (except Laravel/package system tables).
- [x] Every relationship in schema.md's relationship table has a working Eloquent relation, covered by a test.
- [x] Foreign keys refuse deletes (RESTRICT) — tested.
- [x] No `deleted_at` / soft deletes on `entries`.
- [x] All timestamps are stored in UTC.
- [x] Factories exist for every project model.
- [x] schema.md and its ERD images still match the database; if anything had to change, schema.md is updated in the same task.
