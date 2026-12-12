# T-007 — Real-time Foundation: Reverb + Echo

| | |
|---|---|
| Status | To do |
| Type | Feature — foundation |
| Depends on | T-004, T-006 |
| Related | — |
| References | TDR-018 (incl. the channel table, 2026-12-12); TDR-008 (HTTPS / `wss`); architecture.md §5, §7; PRD 03 (permissions) |

## WHAT — the problem

Changes made on one device don't appear on the others. There is no Reverb server, no Echo client, no private-channel authorisation by permission and no shared way for services to broadcast after a change (TDR-018; architecture.md §7).

## WHY — why it matters, and why now

TDR-018 requires live updates on every screen, and broadcasts carry customer data, so channels must be private and permission-checked before any feature starts sending data over them.

It comes now in the build order because T-008, T-009, T-010, T-011, T-016, T-017, T-019, T-024, T-025, T-026 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Live updates work end to end in development: Reverb runs, Echo connects securely, private channels are authorised by permission, and there is one standard way for services to broadcast after a change. Every later screen plugs into this.

### Scope

In:
- Reverb + Echo installation and configuration for development (Herd).
- Private channel authorisation by permission.
- The shared broadcasting pattern (after commit, errors caught and logged, immediate broadcast).
- A frontend helper/hook that pages use to subscribe and refresh their data.

Out:
- Specific events for each feature (added in each feature task).
- Reverb / Nginx `wss` proxy on the studio host (T-019).

### Data changes

None.

### Steps

1. Install **Laravel Reverb** and **Laravel Echo** (latest compatible, TDR-001); configure broadcasting to use Reverb.
2. Development: run Reverb next to the app on Herd; Echo connects over **`wss://`** using Herd's HTTPS (TDR-018).
3. **Private channels only** (TDR-018): one channel per data area, exactly as TDR-018's channel table: `entries`, `accounts`, `settings`, `backup-status`, `history`, `roles`. Authorise each by the **permission(s)** listed there (PRD 03 table), never by role name. The **"عميل"** account is authorised for **none**.
4. **Broadcast immediately, no queue worker** (TDR-018): events implement immediate broadcasting.
5. **After-commit + safe broadcast** (TDR-018): a single shared mechanism used by all services that:
   - dispatches the broadcast only **after the database transaction commits**,
   - **catches and logs** any broadcast error so the save never fails because Reverb is down.
6. **Frontend**: a reusable React hook (TypeScript, strict) that subscribes a page to a channel/event and reloads that page's Inertia props (partial reload) when an event arrives.
7. Tests:
   - Pest: channel authorisation per permission; "عميل" denied everywhere; broadcasting after commit only; a failing broadcast doesn't fail the save and is logged.
   - Playwright: two browser sessions — a change in one updates the other without reload (using the prefixes list from T-004's reference slice).

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Channel list** (open question 1, option A): one private channel per data area — `entries`, `accounts`, `settings`, `backup-status`, `history`, `roles` — each authorised by the permission that views that data. Recorded in TDR-018 (channel table).

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Reverb runs in development; Echo connects over `wss://`.
- [ ] All channels are private and authorised by permission; "عميل" receives nothing — tested.
- [ ] Broadcasts happen only after commit; a Reverb failure is caught, logged, and the save still succeeds — tested.
- [ ] No queue worker is needed for broadcasting.
- [ ] One shared backend mechanism and one frontend hook exist; documented in code for the next tasks.
- [ ] Definition of Done (tasks/README.md) met.
