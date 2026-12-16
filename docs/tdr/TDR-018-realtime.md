# TDR-018 — Real-time Updates Between Devices

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-11 |
| Last updated | 2026-12-16 (packages and development setup, T-007) |

## Context

Customers save their data on the tablet while staff work on the PCs. A new entry must appear on the staff "waiting for photo number" list, and lists like "ready for printing" must stay current across devices (PRD 02 D2-12, D2-15, D2-18).

## Decision

- **Real-time updates with Laravel Reverb** (WebSocket server) on the backend and **Laravel Echo** on the frontend, latest compatible versions (TDR-001).
- Options not chosen: the page polling the server every few seconds; updates only on page reload.
- **Scope: the whole system.** Every screen that shows data someone else can change updates live: waiting for photo number, ready for printing, search results, print status, entry details / edits, printing report, activity history, settings (prefixes), accounts, and the failed-backup notice. Each user only receives updates for screens their permissions allow; the "عميل" tablet account receives none.
- **Channels (decided with the user on 2026-12-12, T-007): one private channel per data area**, each authorised by the permission that views that data, never by role name. The "عميل" account is authorised on none.
  | Channel | Carries | Authorised by (PRD 03 permission) |
  |---|---|---|
  | `entries` | entry created / edited, photo numbers, print status, print events (waiting list, ready list, search, printing report) | any of: Add photo number, Search and copy, Mark printed / set back to not printed, View printing report |
  | `accounts` | accounts created / changed / disabled / re-enabled, own name / username changes | Create / disable / re-enable staff accounts |
  | `settings` | photo number prefixes (settings screen and the prefix dropdowns) | Manage system settings, or Add photo number |
  | `backup-status` | the last backup result (failed-backup notice) | See backup status |
  | `history` | new activity log rows | View edit history |
  | `roles` | roles and their permissions | Create roles and permissions |
- **Broadcast immediately, no queue worker** (events are sent during the request, e.g. `ShouldBroadcastNow`). The load is small, so a queue worker isn't needed now; one can be added later without changing the events' content.
- **Packages (decided with the user on 2026-12-16, T-007):** `laravel/reverb` on the backend; `laravel-echo` with `pusher-js` (the client protocol Echo uses to talk to Reverb) and **`@laravel/echo-react`** (Laravel's official React hooks for Echo) on the frontend. The app's own hook, `useLiveReload`, wraps `@laravel/echo-react`'s `useEcho`, which joins the channel when a page mounts and leaves it when the page unmounts.
- **Development (decided with the user on 2026-12-16, T-007):** Reverb runs next to the Herd site with `php artisan reverb:start --hostname=studio-misr.test`, which serves `wss://` with Herd's own certificate for the site (no Herd Pro service needed). Echo's host, port and scheme come from the `VITE_REVERB_*` keys in `.env`.

## Consequences

- **One more long-running process on the host:** Reverb runs as its own container in the Sail/Docker setup (TDR-007), started and restarted like the others.
- **Secure WebSockets:** the app is served over HTTPS (TDR-008), so Echo connects over `wss://`. The Nginx container must also proxy the WebSocket connection to Reverb, using the same mkcert certificate.
- **Private channels:** broadcasts carry customer data (names, mobiles), so channels are private and authorised by permission. The "عميل" tablet account must not receive staff lists.
- **Broadcasting without a queue:** an immediate broadcast throws an error if Reverb is unreachable. Broadcasts must therefore be sent **after the database transaction commits** and **any broadcast error must be caught and logged**, so the save always succeeds; that update is simply not pushed, and the list catches up on the next update or page load.
- Works fully on the studio LAN; no internet needed.

## Open points

None.
