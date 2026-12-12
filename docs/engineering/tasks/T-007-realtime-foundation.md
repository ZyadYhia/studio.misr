# T-007 — Real-time Foundation: Reverb + Echo

| | |
|---|---|
| Status | To do — 1 open question |
| Type | Feature — foundation |
| Depends on | T-004, T-006 |
| Related | — |
| References | TDR-018; TDR-008 (HTTPS / `wss`); architecture.md §5, §7; PRD 03 (permissions) |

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
3. **Private channels only** (TDR-018): one channel per data area; the list of channels is open question 1. Authorise each by the **permission** that allows viewing that data (PRD 03 table), never by role name. The **"عميل"** account is authorised for **none**.
4. **Broadcast immediately, no queue worker** (TDR-018): events implement immediate broadcasting.
5. **After-commit + safe broadcast** (TDR-018): a single shared mechanism used by all services that:
   - dispatches the broadcast only **after the database transaction commits**,
   - **catches and logs** any broadcast error so the save never fails because Reverb is down.
6. **Frontend**: a reusable React hook (TypeScript, strict) that subscribes a page to a channel/event and reloads that page's Inertia props (partial reload) when an event arrives.
7. Tests:
   - Pest: channel authorisation per permission; "عميل" denied everywhere; broadcasting after commit only; a failing broadcast doesn't fail the save and is logged.
   - Playwright: two browser sessions — a change in one updates the other without reload (using the prefixes list from T-004's reference slice).

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

1. **Channel list:** TDR-018 says channels are private and authorised by permission, but no document lists the channels. Later tasks already name an entries channel (T-010, T-011, T-025), an accounts channel (T-008, T-024), a settings channel (T-009), a backup-status channel (T-026) and a history channel (T-016); T-017 refreshes open roles screens without naming a channel. Options: A — one channel per data area: those five plus a roles channel for T-017, each authorised by the permission that views that data; B — another split. Recommendation: A, because the later tasks are already written against it. To be recorded in TDR-018.

## Acceptance criteria

- [ ] Reverb runs in development; Echo connects over `wss://`.
- [ ] All channels are private and authorised by permission; "عميل" receives nothing — tested.
- [ ] Broadcasts happen only after commit; a Reverb failure is caught, logged, and the save still succeeds — tested.
- [ ] No queue worker is needed for broadcasting.
- [ ] One shared backend mechanism and one frontend hook exist; documented in code for the next tasks.
- [ ] Definition of Done (tasks/README.md) met.
