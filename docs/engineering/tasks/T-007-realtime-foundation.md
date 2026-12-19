# T-007 — Real-time Foundation: Reverb + Echo

| | |
|---|---|
| Status | Done |
| Type | Feature — foundation |
| Depends on | T-004, T-006 |
| Related | T-004 (`RunsInTransactions::broadcastAfterCommit`), T-009 (first live-update Playwright test) |
| Last groomed | 2026-12-16 |
| References | TDR-018 (incl. the channel table, 2026-12-12, widened 2026-12-16); TDR-008 (HTTPS / `wss`); TDR-019 (Reverb in the E2E job); architecture.md §5, §6, §7; PRD 03 (permissions), D3-19, D3-45 |

## WHAT — the problem

Changes made on one device don't appear on the others. There is no Reverb server, no Echo client, no private-channel authorisation by permission and no shared way for services to broadcast after a change (TDR-018; architecture.md §7).

## WHY — why it matters, and why now

TDR-018 requires live updates on every screen, and the lists it updates hold customer data, so channels must be private and permission-checked, and events must carry no customer data (changed 2026-12-16, TDR-018), before any feature starts broadcasting.

It comes now in the build order because T-008, T-009, T-010, T-011, T-016, T-017, T-019, T-024, T-025, T-026 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Live updates work end to end in development: Reverb runs, Echo connects securely, private channels are authorised by permission, and there is one standard way for services to broadcast after a change. Every later screen plugs into this.

### Scope

In:
- Reverb + Echo installation and configuration for development (Herd).
- Private channel authorisation by permission.
- Immediate broadcasting; the after-commit, catch-and-log mechanism already exists from T-004 and is reused (groomed 2026-12-16).
- A frontend hook that pages use to subscribe and refresh their data, on `@laravel/echo-react` (2026-12-16).
- Live-update reloads not counting as activity for the 30-minute rule (PRD 03 D3-45, 2026-12-16).
- Reverb in the CI E2E job (TDR-019, 2026-12-16).

Out:
- Specific events for each feature (added in each feature task).
- Reverb / Nginx `wss` proxy on the studio host (T-019).
- The two-browser Playwright test (a change in one browser shows in the other): moved to T-009, the first task with a real change and event (2026-12-16).

### Data changes

None.

### Steps

1. Install **Laravel Reverb** and **Laravel Echo** (latest compatible, TDR-001); configure broadcasting to use Reverb.
2. Development: run Reverb next to the app on Herd; Echo connects over **`wss://`** using Herd's HTTPS (TDR-018).
3. **Private channels only** (TDR-018): one channel per data area, exactly as TDR-018's channel table: `entries`, `accounts`, `settings`, `backup-status`, `history`, `roles`. Authorise each by the **permission(s)** listed there (PRD 03 table, `App\Enums\Permission`), never by role name. The **"عميل"** account is authorised for **none**. **Changed 2026-12-16:** the table now lists every permission whose screen shows that data (e.g. `entries` also opens to the photo-number correction and entry-edit permissions; `roles` also to "Give an account a later-created role"), so roles created later get their updates. Channel routes go in `routes/channels.php`, registered in `bootstrap/app.php`.
4. **Broadcast immediately, no queue worker** (TDR-018): events implement immediate broadcasting.
5. **After-commit + safe broadcast** (TDR-018): ~~a single shared mechanism used by all services~~ **already built in T-004 (groomed 2026-12-16):** `App\Services\Concerns\RunsInTransactions::broadcastAfterCommit()` (`app/Services/Concerns/RunsInTransactions.php`) dispatches only **after the commit** and **catches and reports** any broadcast error; tested in `tests/Feature/Architecture/TransactionPatternTest.php`. T-007 reuses it unchanged and only checks it against a real Reverb broadcaster.
5b. **Event content** (TDR-018, added 2026-12-16): events carry **no customer data**, only the kind of change and the record IDs. A base event / convention documents this for the feature tasks.
5c. **Idle sessions** (PRD 03 D3-19, D3-45, added 2026-12-16): the hook marks its reloads as live-update reloads; `App\Http\Middleware\ExpireIdleSessions` still logs out an expired session on them but does not refresh `last_activity_at` for them.
6. **Frontend**: a reusable React hook (TypeScript, strict) that subscribes a page to a channel/event and reloads that page's Inertia props (partial reload) when an event arrives. **Changed 2026-12-16:** built on **`@laravel/echo-react`** (`useEcho`), configured once in `resources/js/app.tsx`; pages use only the project hook (in `resources/js/hooks/`).
6b. **Development and CI** (added 2026-12-16): Reverb is added to the processes `composer dev` starts, using the Herd certificate of `studio-misr.test` for `wss://`; `.env.example` moves from `BROADCAST_CONNECTION=log` to Reverb. The CI E2E job (`.github/workflows/ci.yml`) starts Reverb next to `php artisan serve` and Echo uses `ws://` there (TDR-019).
7. Tests:
   - Pest: channel authorisation per permission for every row of TDR-018's table (including a role created later holding only one of the added permissions); "عميل" denied everywhere; after-commit and failure handling with the Reverb broadcaster configured (reusing the T-004 tests); a live-update reload doesn't refresh `last_activity_at` and an expired session is still logged out on it.
   - Vitest: the hook subscribes to the channel / event, runs a partial reload with the right props and the live-update marker, and unsubscribes on unmount.
   - Playwright: on a logged-in page Echo connects to Reverb (connection state reaches "connected"), in dev (`wss://`) and in CI (`ws://`). ~~Two browser sessions — a change in one updates the other without reload (using the prefixes list from T-004's reference slice).~~ Moved to T-009 (2026-12-16). **Built (2026-12-16):** the Playwright test also checks that the prefixes page is authorised on the private `settings` channel and that the server refuses a channel the user has no permission for (staff on `roles`); "عميل" being refused on every channel is proven in Pest, since the "عميل" login details are install-specific `.env` values.

## Decisions taken while planning

Decided with the user on 2026-12-16 while grooming:

- **Step 5 reuses T-004's mechanism** (`RunsInTransactions::broadcastAfterCommit`), no new one. Recorded in this task and architecture.md §6.
- **The two-browser Playwright test moves to T-009**; T-007 is covered by Pest, Vitest and a Playwright connection check. Recorded in this task and T-009.
- **Reverb runs in the CI E2E job** (`ws://` there). Recorded in TDR-019.
- **Events carry no customer data**, only the kind of change and IDs; pages refetch with a partial reload. Recorded in TDR-018 and architecture.md §7.
- **Live-update reloads don't count as activity** for the 30-minute rule. Recorded in PRD 03 D3-45 and TDR-018.
- **Frontend hook on `@laravel/echo-react`**. Recorded in TDR-018.
- **Channels open to every permission whose screen shows the data**. Recorded in TDR-018's channel table.

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Channel list** (open question 1, option A): one private channel per data area — `entries`, `accounts`, `settings`, `backup-status`, `history`, `roles` — each authorised by the permission that views that data. Recorded in TDR-018 (channel table).

**Decided while building (2026-12-16, with the user):**

- **Shared broadcast mechanism** (step 5): it already exists from T-004 — `RunsInTransactions::broadcastAfterCommit()` (after commit, errors reported to the log) with its tests in `tests/Feature/Architecture/TransactionPatternTest.php`. T-007 reuses it and does not add a second one.
- **Two-browser Playwright test** (step 7): the prefixes list has no change to broadcast until T-009. T-007's Playwright test checks that Echo connects and the prefixes page is authorised on the private `settings` channel (that "عميل" is refused is proven in Pest, since the tablet login is install-specific); the "change in one browser, update in the other" test moves to T-009 step 7.
- **CI** (step 7): the E2E job starts Reverb next to `artisan serve`; Echo uses `ws://localhost:8080` there (TDR-019).
- **Development** (step 2): `php artisan reverb:start --hostname=studio-misr.test` with Herd's certificate (TDR-018).
- **Frontend packages** (step 6): `laravel-echo`, `pusher-js` and `@laravel/echo-react`; the app's hook `useLiveReload` wraps `useEcho` (TDR-018).
**Decided while building (2026-12-18, with the user), after rebasing on main's grooming:**

- **Live-update marker** (step 5c): the hook sends the header `X-Live-Update: 1` on its partial reloads; `ExpireIdleSessions` still logs out an expired session on them but doesn't refresh `last_activity_at`. Recorded in TDR-018.
- **Base event** (step 5b): abstract `App\Events\LiveUpdate` (`ShouldBroadcastNow`, one private `BroadcastChannel`, payload only `{ ids }`); feature tasks extend it and name the change with `broadcastAs()`. Recorded in TDR-018.
- **Reverb in `composer dev`** (step 6b): nothing to add. `laravel/reverb` registers `php artisan reverb:start` in `php artisan dev` itself, and it takes `REVERB_HOST` (`studio-misr.test`) as its hostname, so it serves `wss://` with Herd's certificate.
- **"عميل" on `/broadcasting/auth`** (step 7): main's T-021 `KeepTabletOnCustomerForm` redirects the "عميل" account to the customer form from every other route, so it is refused with that redirect before any channel is checked. The Pest test expects the redirect.
- **Failing seeder test outside this task** (verify): `FirstAccountsSeederTest` "does not create the test owner in production" also fails on `main` (the seeder asks for confirmation in production). It is fixed separately, not in T-007, and does not hold T-007 open.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [x] Reverb runs in development; Echo connects over `wss://`.
- [x] All channels are private and authorised by every permission in TDR-018's table; "عميل" receives nothing — tested.
- [x] Broadcasts happen only after commit; a Reverb failure is caught, logged, and the save still succeeds — tested (T-004 mechanism, checked with the Reverb broadcaster).
- [x] Events carry no customer data; pages refetch through a partial reload — documented and tested.
- [x] A live-update reload doesn't keep an owner / super admin session alive; an expired session is still logged out — tested.
- [x] Reverb runs in `composer dev` and in the CI E2E job; Echo connects there — tested (Playwright). Development: `php artisan dev` lists `reverb:start`, and Playwright joined `private-settings` over `wss://` (2026-12-18). CI: proven by the PR's required `E2E` check, which must pass before merging (marked Done with the user on 2026-12-18).
- [x] No queue worker is needed for broadcasting.
- [x] One shared backend mechanism (T-004's) and one frontend hook on `@laravel/echo-react` exist; documented in code for the next tasks.
- [x] Definition of Done (tasks/README.md) met.

## Grooming log

### 2026-12-16

- Baseline: planned on 2026-12-12 (commit `fad2b84`).
- Stale since baseline: step 5's after-commit, catch-and-log mechanism was built in T-004 (`app/Services/Concerns/RunsInTransactions.php`, tests in `tests/Feature/Architecture/TransactionPatternTest.php:32-48`). The Playwright test relied on changing the prefixes list, but T-004's slice is read-only (`routes/settings.php`, `PhotoNumberPrefixController::index` only); writes come in T-009, which depends on T-007.
- Code checked: no Reverb / Echo packages (`composer.json`, `package.json`); no `routes/channels.php` or `config/broadcasting.php`; `.env.example` has `BROADCAST_CONNECTION=log`; `App\Enums\Permission` has every permission the channels need; `ExpireIdleSessions` counts every request as activity; CI E2E job serves `http://localhost:8000` without Reverb (`.github/workflows/ci.yml:120-175`); `php artisan dev` runs the dev processes.
- Impact on current code: `bootstrap/app.php` (channel routes), new `routes/channels.php`, `config/broadcasting.php`, `config/reverb.php`, `.env.example`, `resources/js/app.tsx` (Echo setup), `resources/js/hooks/` (new hook), `composer.json` / `package.json`, the dev processes, `app/Http/Middleware/ExpireIdleSessions.php` and its tests (`tests/Feature/Auth/SessionLengthTest.php`), `.github/workflows/ci.yml` (E2E job).
- Decided with the user: reuse T-004's mechanism; move the two-browser test to T-009; Reverb in the CI E2E job → TDR-019; events without customer data → TDR-018, architecture.md §7; live-update reloads are not activity → PRD 03 D3-45, TDR-018; `@laravel/echo-react` → TDR-018; wider channel permissions → TDR-018 channel table.
- Still open: none.
- Result: Ready to build.
