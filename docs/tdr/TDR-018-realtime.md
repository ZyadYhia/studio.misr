# TDR-018 — Real-time Updates Between Devices

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-11 |
| Last updated | 2026-12-23 (backup status event, T-026; own account events, T-024); 2026-12-21 (roles events, T-017; history event, broadcast timeout and history reload delay, T-016; accounts events, T-008; prefix event and async reloads, T-009); 2026-12-18 (base event and live-update marker, T-007) |

## Context

Customers save their data on the tablet while staff work on the PCs. A new entry must appear on the staff "waiting for photo number" list, and lists like "ready for printing" must stay current across devices (PRD 02 D2-12, D2-15, D2-18).

## Decision

- **Real-time updates with Laravel Reverb** (WebSocket server) on the backend and **Laravel Echo** on the frontend, latest compatible versions (TDR-001).
- Options not chosen: the page polling the server every few seconds; updates only on page reload.
- **Scope: the whole system.** Every screen that shows data someone else can change updates live: waiting for photo number, ready for printing, search results, print status, entry details / edits, printing report, activity history, settings (prefixes), accounts, and the failed-backup notice. Each user only receives updates for screens their permissions allow; the "عميل" tablet account receives none.
- **Channels (decided with the user on 2026-12-12, T-007): one private channel per data area**, each authorised by the permission that views that data, never by role name. The "عميل" account is authorised on none.
  | Channel | Carries | Authorised by (PRD 03 permission) |
  |---|---|---|
  | `entries` | entry created / edited, photo numbers, print status, print events (waiting list, ready list, search, printing report) | any of: Add photo number, Search and copy, Mark printed / set back to not printed, View printing report. **Added (2026-12-16, T-007):** Correct photo number (within 10 min, own entry), Correct photo number (any time), Edit entry data (within 10 min of saving), Edit entry data (any time) |
  | `accounts` | accounts created / changed / disabled / re-enabled, own name / username changes | Create / disable / re-enable staff accounts. **Added (2026-12-16, T-007):** Create studio owner accounts, Create "عميل" accounts, Disable / re-enable studio owner accounts, Give an account a later-created role / change an account's role |
  | `settings` | photo number prefixes (settings screen and the prefix dropdowns) | Manage system settings, or Add photo number |
  | `backup-status` | the last backup result (failed-backup notice) | See backup status |
  | `history` | new activity log rows | View edit history |
  | `roles` | roles and their permissions | Create roles and permissions. **Added (2026-12-16, T-007):** Give an account a later-created role / change an account's role |
- **Who a channel is open to (decided with the user on 2026-12-16, T-007):** every permission whose screen shows that channel's data authorises it, so a role created later (PRD 03 D3-37) gets the updates for every screen it can open. "Enter customer data" alone authorises nothing (the "عميل" account).
- **What an event carries (decided with the user on 2026-12-16, T-007):** **no customer data** — only the kind of change and the IDs of the records changed. The page then fetches its data with an Inertia partial reload, which goes through the normal login, session and permission checks. Channel authorisation is checked only when a page subscribes, so an expired session or a disabled account on a page that is still open receives no customer data this way.
- **Frontend (decided with the user on 2026-12-16, T-007):** Laravel's official **`@laravel/echo-react`** package (its `useEcho` hook, latest compatible version, TDR-001), wrapped in **one project hook** that subscribes a page to a channel / event and runs the partial reload. Pages use the project hook, not `useEcho` directly.
- **Live updates are not "use" for the 30-minute rule (decided with the user on 2026-12-16, T-007; PRD 03 D3-45):** a partial reload started by a live update is marked as such; the idle-session check still runs on it (an expired session is still logged out), but it does not refresh the last-activity time. **How it is marked (decided with the user on 2026-12-18, T-007):** the project hook sends the request header **`X-Live-Update: 1`** on its partial reloads; `ExpireIdleSessions` reads it.
- **Base event (decided with the user on 2026-12-18, T-007):** every live-update event extends the abstract **`App\Events\LiveUpdate`**: it is broadcast immediately (`ShouldBroadcastNow`) on one private data-area channel, and its payload is **only the IDs** of the records changed (`{ ids: [...] }`). The kind of change is the event's name (`broadcastAs()`), set by each feature task.
- **Accounts events (added 2026-12-21, decided with the user, T-008):** on the `accounts` channel, `account.created`, `account.disabled`, `account.enabled` and `account.login_reset`, each carrying the account's ID; the accounts screen reloads its `accounts` prop on any of them.
- **Own account events (added 2026-12-23, decided with the user, T-024):** a user changing their own name / username sends `account.profile_updated`, and changing their own login sends `account.login_changed`, on the `accounts` channel with the account's ID; the accounts screen reloads its list on them like the other account events.
- **A live reload never cancels the user's own request (decided with the user on 2026-12-21, T-009):** the project hook's partial reload is an Inertia **async** visit. A normal (sync) reload interrupts the request the user has running, so a delete, add or edit sent at the moment another screen's change arrived could be dropped before it reached the server.
- **Prefix event (decided with the user on 2026-12-21, T-009):** every prefix change (add, change, remove, mark default) sends **`App\Events\PhotoNumberPrefixesChanged`** on the `settings` channel, named **`prefixes.changed`** (pages listen for `.prefixes.changed`), with the IDs of the prefixes changed. The settings screen reloads its `prefixes` prop; the prefix dropdowns (T-010, T-011) listen for the same event.
- **History event and its limits (added 2026-12-21, decided with the user, T-016, PR #25 review):** every new activity log row sends **`App\Events\ActivityLog\ActivityRecorded`** on the `history` channel, named **`activity.recorded`** (pages listen for `.activity.recorded`), with the row's ID; this includes log in, log out and failed logins. So that a broadcast never holds a request up for long, the Reverb broadcaster gives up after **2 seconds** (Guzzle `connect_timeout` and `timeout` in `config/broadcasting.php`); the error is caught and logged as for any broadcast. So that a burst of rows (e.g. many failed logins) doesn't reload the history once per row, the history screen waits **1 second after the last event** before it reloads (`useLiveReload`'s optional delay); other screens reload at once.
- **Roles events (added 2026-12-21, decided with the user, T-017):** every role change (created, permissions changed, renamed, deleted) sends **`App\Events\RolesChanged`** on the `roles` channel, named **`roles.changed`**, with the IDs of the roles changed; the roles screen reloads its roles, and the accounts screen reloads its role list. An account's role change sends **`account.role_changed`** on the `accounts` channel with the account's ID. A user whose permissions changed gets the new menu on their next reload (their pages read the permissions on every request).
- **Backup status event (added 2026-12-23, decided with the user, T-026):** after **every** backup result is saved in `system_status.last_backup` (success too, so the banner clears), the backup service sends **`App\Events\BackupStatusChanged`** on the `backup-status` channel, named **`backup.status_changed`** (pages listen for `.backup.status_changed`), with the ID of the `system_status` row. The app shell of a user with "See backup status" reloads its shared `backupNotice` prop on it.
- **Connection shown to the user (added 2026-12-17, decided with the user, T-031; built in T-032):** the PC app-shell header shows whether the Echo connection is up (connected / not connected, reconnecting), as set in design-system.md DS-27. The «عميل» tablet doesn't show it.
- **Broadcast immediately, no queue worker** (events are sent during the request, e.g. `ShouldBroadcastNow`). The load is small, so a queue worker isn't needed now; one can be added later without changing the events' content.
- **Packages (decided with the user on 2026-12-16, T-007):** `laravel/reverb` on the backend; `laravel-echo` with `pusher-js` (the client protocol Echo uses to talk to Reverb) and **`@laravel/echo-react`** (Laravel's official React hooks for Echo) on the frontend. The app's own hook, `useLiveReload`, wraps `@laravel/echo-react`'s `useEcho`, which joins the channel when a page mounts and leaves it when the page unmounts.
- **Development (decided with the user on 2026-12-16, T-007):** Reverb runs next to the Herd site with `php artisan reverb:start --hostname=studio-misr.test`, which serves `wss://` with Herd's own certificate for the site (no Herd Pro service needed). Echo's host, port and scheme come from the `VITE_REVERB_*` keys in `.env`.

## Consequences

- **One more long-running process on the host:** Reverb runs as its own container in the Sail/Docker setup (TDR-007), started and restarted like the others.
- **Secure WebSockets:** the app is served over HTTPS (TDR-008), so Echo connects over `wss://`. The Nginx container must also proxy the WebSocket connection to Reverb, using the same mkcert certificate.
- **Private channels:** ~~broadcasts carry customer data (names, mobiles), so channels are private and authorised by permission.~~ **Changed (2026-12-16, T-007):** events carry no customer data (see Decision); channels are still private and authorised by permission, because even the kind of change and the IDs are internal. The "عميل" tablet account must not receive staff lists.
- **Broadcasting without a queue:** an immediate broadcast throws an error if Reverb is unreachable. Broadcasts must therefore be sent **after the database transaction commits** and **any broadcast error must be caught and logged**, so the save always succeeds; that update is simply not pushed, and the list catches up on the next update or page load.
- Works fully on the studio LAN; no internet needed.

## Open points

None.
