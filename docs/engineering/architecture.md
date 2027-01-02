# Architecture

| | |
|---|---|
| Status | v1.0 — all points settled with Zyad (2026-12-11) |
| Last updated | 2027-01-02 |

Sources: `docs/prd/` (business rules), `docs/tdr/` (technical decisions). This file only connects them; it never overrides them.

## 1. System context

```
                    ┌──────────────── Studio LAN (no internet needed day to day) ───────────────┐
                    │                                                                          │
 [Tablet]  ── HTTPS ┤                                                                          │
 "عميل" account     │        Studio host (Windows + WSL2 + Docker Desktop)       TDR-007        │
                    │   ┌──────────────────────────────────────────────────────────────┐       │
 [PC 2 + Photoshop] ┼──►│  Nginx container (TLS, mkcert cert)   TDR-008                │       │
 staff accounts     │   │          │                                                    │       │
                    │   │          ▼                                                    │       │
 [Owner PC]  ───────┤   │  Laravel app container (Sail)          TDR-002/005           │       │
 owner / staff      │   │          │                                                    │       │
                    │   │          ▼                                                    │       │
                    │   │  SQLite file in a Docker named volume  TDR-006               │       │
                    │   │  Reverb container (WebSockets, live updates)  TDR-018        │       │
                    │   └──────────────────────────────────────────────────────────────┘       │
                    └───────────────────────────────────────┬──────────────────────────────────┘
                                                            │ internet (only when needed)
                                    ┌───────────────────────┴────────────────────┐
                                    ▼                                            ▼
                     Owner's Google Drive (daily backups, TDR-016)   Private GitHub repo (git pull, TDR-017)
```

- Devices reach the app by an internal name such as `studio.lan` (or the host's static IP), over HTTPS (TDR-008).
- The host is the studio owner's PC, the **master PC** (TDR-007, confirmed with the studio owner); anyone in the studio may use it.

## 2. Application stack

| Layer | Technology | Source |
|---|---|---|
| Backend | Laravel, PHP (latest Laravel supports) | TDR-001, TDR-002 |
| Frontend | React + Inertia, TypeScript only, Vite | TDR-003 |
| UI | Tailwind CSS + shadcn/ui, Noto Sans Arabic, RTL/LTR by language | TDR-004 |
| Routes in TS | Wayfinder (from the starter kit) | TDR-005 |
| DTOs | `spatie/laravel-data` for input and output DTOs; `spatie/laravel-typescript-transformer` generates TypeScript types from the output DTOs | this file, §6 |
| Translations | Laravel PHP lang files → converted at build time → i18next / react-i18next | TDR-013 |
| Auth | Fortify, login/logout only, 4-digit PIN (hashed), 5 tries → 3-min lock | TDR-009 |
| Permissions | spatie/laravel-permission, super admin bypass, code checks permissions not roles | TDR-010 |
| Activity history | spatie/laravel-activitylog, every action, kept forever | TDR-011 |
| Database | SQLite, WAL, busy timeout, foreign keys on, integer IDs | TDR-006 |
| Backups | spatie/laravel-backup → owner's Google Drive, daily, 30 days, local copy if upload fails | TDR-016 |
| Real-time | Laravel Reverb (WebSocket server) + Laravel Echo, private channels over `wss://` | TDR-018 |
| Code quality | Pint, Larastan (max), Oxlint + Oxfmt, strict TypeScript; **Husky pre-commit hook** runs Pint on staged `.php` and Oxlint + Oxfmt on staged `.ts`/`.tsx` | TDR-015 |
| Testing | Pest, Vitest + React Testing Library, Playwright | TDR-014 |
| CI | GitHub Actions `CI` workflow on every PR and push to `main`: Backend lint, Frontend lint, Tests, E2E jobs, required to merge; PR description template | TDR-019 |

## 3. Request flow

```
Browser (React page) ──Inertia request──► Nginx (TLS) ──► Laravel
   Laravel: route → middleware (auth, locale, permission) → controller
            → validation (form request) → domain logic → Eloquent → SQLite
            → activity log entry
            → Inertia response (page name + props) ──► React renders page
```

- One request at a time per user; SQLite WAL lets readers work while one write is in progress (TDR-006).
- No public API: the only clients are the app's own Inertia pages.

## 4. Functional modules

Each module maps to PRD decisions. Screens are Inertia pages.

| Module | What it does | Who | PRD |
|---|---|---|---|
| Customer entry | Form: mobile, name, extra 1, extra 2, number of photos, same/different caption, save, cancel. Staff version can include photo number(s). **Added (2026-12-16):** "check your data" info banner above the form; "حفظ" opens a confirmation modal (text summary: name, mobile, extra 1, extra 2, empty ones hidden; one block per photo) with "تأكيد" / "رجوع للتعديل" — the same on the edit screen | عميل, staff, owner, super admin | 01, D1-32 – D1-37 |
| Waiting for photo number | List of entries still missing photo numbers; newest first by default, sort dropdown (2026-12-16); name, time, last 4 mobile digits (only with "See customer mobile", 2026-12-31, T-047); add photo numbers with prefix dropdown | staff+ | 02 D2-2, D2-12–D2-15, D2-54 |
| Ready for printing | Day-by-day list, oldest first by default with a sort dropdown (2026-12-16), of entries with all photo numbers, each under the Cairo day it became ready (its last photo number); mark the whole day printed, or set the rows still shown back, with one confirmed button (2026-12-25); an entry with several photos stays until all are printed (2026-12-25) | staff+ | 02 D2-15, D2-18, D2-41, D2-45, D2-51 – D2-53, D2-56 |
| Search & copy | Search by photo number (contains, ignores prefix), name, mobile, date (**2026-12-16:** single day or range, quick picks today / yesterday / last 24 h / last 7 days); today first + "show older", and all days when a name or mobile is typed (2027-01-02, T-055); newest first by default with a sort dropdown (2026-12-16); copy button per field | staff+ | 02 D2-5–D2-7, D2-17, D2-20–D2-31, D2-45–D2-47, D2-57 |
| Print status | Printed / not printed **for each photo** (2026-12-25; a dialog picks the photos when the entry has several) (only entries with all photo numbers), can switch back; every printing counted; one entry, or several at once from the ready list (2026-12-25) | staff+ | 02 D2-9, D2-31–D2-34, D2-42, D2-51, D2-53 |
| Editing | Staff: within 10 min of saving; owner: any data, any time; photo number correction rules (never removed); number of photos editable | staff+, owner | 00 D10, 02 D2-4, D2-35, D2-43, D2-44, D2-59 |
| Printing report | Photos printed: totals and per staff member, customer names that can be hidden (2026-12-29; sort dropdown, newest first by default, 2026-12-16), any day or range | owner, super admin | 00 D16, 02 D2-45, D2-58 |
| Settings | Photo number prefixes, one default | owner, super admin | 02 D2-19, D2-22–D2-26 |
| Accounts | Create/disable/re-enable staff, owner and "عميل" accounts, reset PINs / passwords; super admin accounts hidden from owners and never changed from the screen (2026-12-21, T-008) | owner, super admin | 03 D3-11, D3-14, D3-26, D3-28, D3-31 – D3-35, D3-47 – D3-50 |
| Roles & permissions | Create roles from the 19 assignable permissions (D3-55); edit owner / staff / later roles; rename, remove unused; change an account's role on the accounts screen (D3-56) | super admin | 03 D3-9, D3-37–D3-40, D3-55 – D3-58 |
| My account settings | Own name and username; own login method and new PIN / password (password for super admin / owner only); opened from the user menu; saved through `PATCH /account/profile` (`account.profile.update`) and `PUT /account/login` (`account.login.update`) (2026-12-23, T-024) | every role with an own-account permission (not عميل) | 03 D3-29, D3-30, D3-33, D3-60 |
| Activity history | View every recorded action; newest first by default with a sort dropdown (2026-12-16), 50 per page; filters by user, action group (12 groups, 2026-12-21; 13 since T-017), date, photo number; filtered to one entry from the per-entry link (link built by T-013, T-014); super admin rows shown to the owner, super admin accounts not in the owner's user filter (2026-12-21, T-016); a mobile's values only with "See customer mobile" (2026-12-31, T-049) | owner, super admin | 03 D3-23, D3-24, D3-36, D3-51 – D3-53, D3-61, 02 D2-45 |
| Auth | Name dropdown (super admin hidden) + PIN / password, session rules per role | everyone | 03 D3-16–D3-22 |
| Backups | Daily backup at 14:00 Cairo with catch-up; failed-backup banner on every page | system; notice to "See backup status" (owner, super admin) | TDR-016, 03 D3-42 |
| Maintenance | Arabic maintenance message (with one English line) during updates | system | TDR-017 |
| Navigation | Collapsible sidebar by permission, in two groups (DS-25); landing page per role; 403 page inside the shell; "عميل" kept on the customer form | everyone except عميل | 03 D3-41, DS-18, DS-25 |

**Screen URLs (decided with the user on 2026-12-17, T-021).** T-021 registers each screen's route with its permission check and a placeholder page; the feature task replaces the placeholder and keeps the URL and route name:

| Screen | URL | Route name | Permission | Task |
|---|---|---|---|---|
| Customer entry (tablet and staff PC, one URL; the layout follows the user) | `/entries/create` | `entries.create` | `entries.create` | T-010 |
| Waiting for photo number | `/entries/waiting` | `entries.waiting` | `photo_numbers.add` | T-011 |
| Ready for printing | `/entries/ready` | `entries.ready` | `entries.mark_printed` | T-012 |
| Search | `/search` | `search.index` | `entries.search` | T-013 |
| Edit entry (added 2026-12-29, T-014; opened from search and the waiting list, not in the sidebar). The save is `PUT /entries/{entry}`, `entries.update` | `/entries/{entry}/edit` | `entries.edit` | any of `entries.edit_recent`, `entries.edit_any`, `photo_numbers.correct_own_recent`, `photo_numbers.correct_any`; what can be changed follows PRD 02 D2-59 | T-014 |
| Printing report | `/reports/printing` | `reports.printing` | `reports.printing.view` | T-015 |
| Activity history | `/activity` | `activity.index` | `activity_log.view` | T-016 |
| Settings (prefixes) | `/settings/photo-number-prefixes` | `photo-number-prefixes.index` | `settings.manage` | T-009 |
| Accounts | `/accounts` | `accounts.index` | `accounts.staff.manage` | T-008 |
| Roles & permissions | `/roles` | `roles.index` | `roles.manage` | T-017 |
| My account settings (user menu, not the sidebar; added 2026-12-23) | `/account` | `account.edit` | `own_account.profile` or `own_account.login_method` | T-024 |

**Print status URLs (decided with the user on 2026-12-28, T-025):** `PUT /entries/{entry}/print-status` changes one entry and `PUT /entries/print-status` changes several at once (PRD 02 D2-51). Both need `entries.mark_printed`. **Added (2026-12-28, decided with the user, T-012): what they send back.** Both redirect back to the screen, so what the screen needs is sent as one-time data (`Inertia::flash`), the way the waiting list gets an entry's latest numbers. The change of one entry sends its latest print status (`PrintStatusData`: version and photos), after a save and also after a change refused for an old version. The change of several sends the entries changed with their new version, and the latest print status of each entry skipped, not only how many. The ready list needs it because a row marked printed stays on the screen while the server's list no longer has it (PRD 02 D2-52, D2-56 e).

**Changed (2026-12-30, T-015):** every screen above is built, so the placeholder page and its route helper are removed. ~~Until its feature task is built, a placeholder route checks its permission with Laravel's `can:` route middleware (it has no input and no controller); the feature task moves the check into its Form Request and policy (§6).~~ A URL that matches no page gives a 404, except for "عميل", who is sent back to the customer form. `/` sends a logged-in user to their landing page (D3-41) and a guest to the login page; the starter kit's welcome and `/dashboard` pages are removed (T-021).

## 5. Cross-cutting rules (enforced on the server, not only in the UI)

- **No deletion** of entries: no route, no button (TDR-010 consequence).
- **Time windows:** staff edit within 10 minutes of saving; staff photo-number correction within 10 minutes of adding it. Checked on the server with the server clock.
- **Validation:** Arabic-only name; extra info rules (Arabic and English letters, English digits, a few symbols: PRD 01 D1-15, changed 2026-12-17 in T-010); Egyptian mobile 010/011/012/015, 11 digits; English digits only (PRD 01).
- **Every action is logged** (TDR-011).
- **Permissions are checked on every request**, the UI only hides what the user can't do.
- **Activity history has its own service:** `ActivityLogService` (with its contract `ActivityLogServiceContract`) is the only place that writes to the activity log (on top of spatie/laravel-activitylog, TDR-011). Other services call it through the contract after each operation, **inside the same transaction**, so the change and its log row are saved together or not at all. Actions that don't go through a business service (log in / log out, failed backup) call it from listeners on those events.
- **Two people editing the same entry:** optimistic locking. Each entry carries a version number; a save sends the version it started from. If someone else saved in between, the save is refused, the second person sees a warning that the entry was just changed by someone else, and their screen reloads the latest data (live update, TDR-018) so they can redo their change on top of it. **Added (2026-12-25, T-025):** when several entries are changed at once (PRD 02 D2-51), each entry is checked against its own version: a stale one is skipped and reported, and the others are saved. **Added (2026-12-28, decided with the user, T-025):** adding photo numbers to a saved entry also adds 1 to its version, once per save however many numbers were added (PRD 02 D2-37). That save sends no version and is not refused for an old one: it has its own check, that the numbers still fit (PRD 02 D2-54 e). A new entry starts at version 1, also when it is saved with its photo numbers.
- **Sessions:** stored in the database (Laravel's database session driver, SQLite). Session length is applied per role: staff and "عميل" never expire; super admin and owner expire after 30 minutes without use (PRD 03). **Added (2026-12-15, T-006):** the session lifetime is set very long (10 years) and an `ExpireIdleSessions` middleware logs out super admin and studio owner users after 30 minutes without a request; roles created later never expire (PRD 03 D3-44, TDR-009).
- **Time:**
  - **Stored in UTC** in the database (`created_at`, `updated_at` and every other timestamp). Laravel's app time zone stays `UTC`.
  - **Shown and calculated in Egypt time (`Africa/Cairo`)** for every user: all times on screen, "today", day-by-day lists, date filters, and report periods. Day boundaries are computed in Cairo time, then converted to UTC for the database query.
  - Egypt's summer time is handled by the `Africa/Cairo` time zone rules: if summer time is applied or cancelled, nothing in the code changes.
  - 10-minute windows are measured as a duration on the stored UTC times, so they are never affected by summer-time changes.
- **Locale:** each user's language drives translations and RTL/LTR; the tablet resets to Arabic after Save/Cancel. **Added (2026-12-15, T-005):** a `SetLocale` middleware sets the app locale from the logged-in user's `users.locale` (the default `ar` otherwise). The language and theme are saved through their own Form Request → controller → service → repository path; on the tablet the language switch is temporary and belongs to the tablet layout (TDR-013). Changing one's own theme or language is not logged (TDR-011).

## 6. Code structure (decided)

The project follows Laravel's standard structure (models, HTTP layer, providers, etc.) and adds a strict **service layer**. Goal: clean code with one clear, strict architecture that every task follows.

**Principles (mandatory for every task):** all **SOLID** principles and **clean code / clean architecture**. The rules below are strict; code that breaks them is not merged.

```
HTTP request
   │
   ▼
Form Request    → ALL validation + authorization (policies) happen here, before the controller runs.
   │
   ▼
Controller      → receives the validated, authorized request, builds an input DTO, calls the service, returns the response (Inertia page / redirect). No business logic, no CRUD.
   │ calls
   ▼
Service contract (interface)   → defines what the service offers
   │ implemented by
   ▼
Service         → business rules (10-minute windows, photo-number rules, print events); opens a DB transaction
                  for operations that change several records; maps models to output DTOs.
   │ calls
   ▼
Repository contract (interface)
   │ implemented by
   ▼
Repository      → the only place that reads/writes data (CRUD and queries) through Eloquent; returns models.
   │
   ▼
Eloquent models → SQLite
```

Rules:
- **Controllers never perform CRUD** or business logic; they only receive requests, call a service, and return a response.
- **Every service has a contract** (interface) that defines its methods. Controllers depend on the contract, not the concrete class.
- **Services hold the business rules** (e.g. 10-minute windows, photo-number rules, print events) and work only through repository contracts. Services never build Eloquent queries or save models themselves.
- **Repositories are the only layer that performs CRUD** against the database.
- **Repositories have contracts** (interfaces), like services; services depend on the repository contracts (Dependency Inversion), bound in the service provider.
- **Repositories return Eloquent models to services**; services turn them into output DTOs. Models never go past the service layer.
- **Transactions:** a service method that changes more than one record (e.g. saving several entries at once, adding a photo number and moving the entry to "ready for printing") wraps its work in one database transaction (`DB::transaction`), so it all succeeds or all rolls back. The transaction boundary is the service method, because the service defines the business operation. Services use the `App\Services\Concerns\RunsInTransactions` trait: `transaction()` for the work, and `broadcastAfterCommit()` for live-update events, which are sent only after the commit, with any broadcasting error reported and never undoing the saved change (TDR-018, T-004).
- **No separate Unit of Work layer:** Laravel's database transaction already gives that guarantee; a Unit of Work class on top of Eloquent (Active Record) would add a layer without a separate responsibility.
- **Authorization is checked outside the services**, in the Form Request using Laravel **policies** (permissions from spatie/laravel-permission, TDR-010). Services never check permissions; their job is the business rules and working with repositories.
- **Validation lives only in Form Requests.** Services receive data that is already validated and do not validate it again.
- **DTOs separate the outside world from the database:**
  - *Input DTOs* carry data coming from the user into services (e.g. `CreateEntryData`).
  - *Output DTOs* carry data going back to the user (Inertia props).
  - Eloquent models never leave the service layer; the frontend never receives a model directly.
  - **Tool:** `spatie/laravel-data` for both input and output DTOs, latest compatible version (TDR-001). Checked 2026-12-11: supports Laravel 13.
  - **TypeScript types:** `spatie/laravel-typescript-transformer` (with its laravel-data extension) generates a TypeScript type for every output DTO, so React pages receive exactly the shape the backend sends (strict TypeScript, TDR-015). Checked 2026-12-11: supports Laravel 13. Types are regenerated as part of the frontend build (development and the update flow in TDR-017): `npm run types:generate` (run by `npm run build`) writes `resources/js/types/generated.d.ts`, committed with the code. DTOs are marked `#[TypeScript]`; enums in `app/Enums` are generated too. Pages use them as global types, e.g. `App.DataTransferObjects.Output.PhotoNumberPrefixData` (T-004).
- **Login (added 2026-12-15, T-006):** Fortify keeps its login / logout routes and controller; validation is our `LoginRequest` (extends Fortify's, bound in the container) and the check runs through `Fortify::authenticateUsing` → `AuthenticationServiceContract` → `UserRepositoryContract`. Log in / log out are logged by listeners on the auth events; failed tries and locks are logged by the service (TDR-009, TDR-011).
- Contracts are bound to their services in a service provider, so implementations can be swapped (e.g. in tests).

Folders:
```
app/
  Contracts/Services/   EntryServiceContract.php, PhotoNumberServiceContract.php, ...
  DataTransferObjects/  Input/ and Output/ DTOs
  Repositories/         EntryRepository.php, PhotoNumberRepository.php, ...
  Contracts/Repositories/  EntryRepositoryContract.php, ...
  Policies/             authorization used by Form Requests
  Services/             EntryService.php, PhotoNumberService.php, ...
  Http/Controllers/     thin controllers
  Http/Requests/        validation (form requests)
  Models/
  Providers/            ServiceLayerServiceProvider.php (contract → service / repository bindings)
  Backup/               classes that extend spatie/laravel-backup, e.g. KeepRecentBackups (30-day cleanup that keeps copies not yet uploaded); added 2026-12-16, T-018
```

## 7. Background work

- **Scheduler:** Laravel's scheduler runs in **its own container** on the host (not a Windows scheduled task). Runs the daily backup at 14:00 Cairo time, with a catch-up run when the PC was off at that time (TDR-016). Restarted by every update (TDR-017 step 8). **Added (2026-12-16, T-018):** it runs `php artisan backup:database --scheduled` every minute; the command makes the backup only when it is due (14:00, catch-up, or the hourly retry after a failure).
- **Real-time:** every change anywhere in the system fires a broadcast event after its transaction commits; Reverb pushes it to every screen showing that data, for users allowed to see it (TDR-018). Events are broadcast immediately during the request. **Added (2026-12-16, T-007):** events carry no customer data, only the kind of change and record IDs; the page refetches with an Inertia partial reload through one project hook built on `@laravel/echo-react`, and that reload doesn't count as activity for the 30-minute session rule (PRD 03 D3-45). **Added (2027-01-01, T-050):** a page runs one live reload at a time, so a late answer never replaces newer data (TDR-018). **Added (2027-01-01, T-051):** after the browser's Back or Forward button, a live screen asks the server for its data again; that is the user's own request and counts as activity (TDR-018, PRD 03 D3-45).
- **No queue worker** in the first version; can be added later if needed.

## 8. Environments

| | Development | Studio host |
|---|---|---|
| Runtime | Laravel Herd | Laravel Sail on Docker Desktop + WSL2 |
| SQLite | file in repo `database/`, not committed | Docker named volume |
| HTTPS | Herd local | Nginx container + mkcert |
| Updates | — | `git pull` flow (TDR-017) |

## 9. Open questions

None. Architecture is settled.
