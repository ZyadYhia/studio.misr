# T-004 — Architecture Skeleton

| | |
|---|---|
| Status | In progress |
| Type | Feature — foundation |
| Depends on | T-002, T-003 |
| Related | T-009 (extends the reference slice built here) |
| References | architecture.md §6 (code structure) and §5 (cross-cutting rules), TDR-010, TDR-011, PRD 03 (permission table); schema.md spatie permission tables (`roles`, `permissions`, `model_has_roles`, `role_has_permissions`, `model_has_permissions`), `activity_log` |

## WHAT — the problem

The code structure decided in architecture.md §6 (Form Request → controller → service contract → service → repository contract → repository, DTOs, policies) and the shared pieces every feature needs (roles and permissions from PRD 03, `ActivityLogService`, the transaction / broadcast-after-commit pattern) don't exist yet.

## WHY — why it matters, and why now

architecture.md §6 makes these layers mandatory for every task. If they don't exist before the first feature, each feature task would invent its own wiring, and permissions / activity logging would be built differently in each place (architecture.md §5, §6; TDR-010; TDR-011).

It comes now in the build order because T-006, T-007, T-009, T-016, T-017, T-018 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The layers from `architecture.md` exist and are wired together, with the shared building blocks (DTO tooling, permissions, activity log service, broadcasting-safe pattern) ready, so feature tasks only add code in the right places.

### Scope

In:
- Folders and base wiring: `app/Contracts/Services`, `app/Services`, `app/Contracts/Repositories`, `app/Repositories`, `app/DataTransferObjects/Input`, `app/DataTransferObjects/Output`, `app/Policies`, `app/Http/Requests`, `ServiceLayerServiceProvider`.
- `spatie/laravel-data` + `spatie/laravel-typescript-transformer` setup.
- spatie/laravel-permission configuration, roles and permissions seeder, super admin bypass.
- `ActivityLogService` + contract.
- One reference slice that shows the pattern end to end.

Out:
- Real features (customer entry, photo numbers, search, …) — later tasks.
- Reverb / Echo setup (T-007); only the pattern for "broadcast after commit, catch and log errors" is documented here.

### Data changes

No new tables. The seeder writes roles and permissions into the spatie tables (PRD 03 permission table); `ActivityLogService` writes to `activity_log`.

### Steps

1. Create the folders above and `ServiceLayerServiceProvider`, registered in the app, that binds every **contract → implementation** (services and repositories).
2. Install **spatie/laravel-data** and **spatie/laravel-typescript-transformer** (with the laravel-data extension). Configure TypeScript output into `resources/js/types/` and add the generation step to the frontend build (TDR-017 step 5).
3. Configure **spatie/laravel-permission**:
   - Seeder creating the roles **super admin, studio owner, staff, عميل** and the permissions from PRD 03's permission table, assigned per role.
   - **Super admin passes every check** (global "allow all" before other checks) (TDR-010).
   - Policies check **permissions, not role names**.
4. **`ActivityLogServiceContract` + `ActivityLogService`** (on spatie/laravel-activitylog): one method family to record an action with: who, role, when, account/device, IP, user agent, subject, old/new values (TDR-011). It is the only class that writes to the activity log.
5. **Reference slice** (to prove the layers, reused later by the Settings feature): *list photo number prefixes* —
   - Form Request (authorize via policy + validation) → thin controller → `PhotoNumberPrefixServiceContract` → service → `PhotoNumberPrefixRepositoryContract` → repository → model → output DTO → Inertia page receiving the generated TypeScript type.
6. Write the pattern for **transactions and broadcasting** as a short section in the code (base service helper or documented convention): multi-record operations in `DB::transaction`; activity log written inside the same transaction; broadcasts sent only after commit, with errors caught and logged (TDR-018).
7. Tests (Pest): contract bindings resolve; super admin passes any permission; staff/عميل get exactly PRD 03's permissions; `ActivityLogService` writes the expected fields; reference slice returns DTOs (never models) to the page.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] All folders exist and every contract is bound in `ServiceLayerServiceProvider`.
- [x] Controllers in the reference slice contain no CRUD and no business logic; validation and authorization run in the Form Request.
- [x] Roles and permissions match PRD 03's permission table; super admin bypass works — tested.
- [x] `ActivityLogService` is the only writer to the activity log; records include all TDR-011 fields — tested.
- [x] Output DTOs generate TypeScript types; the reference page compiles in strict TypeScript using them.
- [x] Models never reach the frontend (reference slice returns DTOs only).
- [x] Full check command from T-002 passes.
