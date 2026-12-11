# TDR-018 — Real-time Updates Between Devices

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-11 |

## Context

Customers save their data on the tablet while staff work on the PCs. A new entry must appear on the staff "waiting for photo number" list, and lists like "ready for printing" must stay current across devices (PRD 02 D2-12, D2-15, D2-18).

## Decision

- **Real-time updates with Laravel Reverb** (WebSocket server) on the backend and **Laravel Echo** on the frontend, latest compatible versions (TDR-001).
- Options not chosen: the page polling the server every few seconds; updates only on page reload.
- **Scope: the whole system.** Every screen that shows data someone else can change updates live: waiting for photo number, ready for printing, search results, print status, entry details / edits, printing report, activity history, settings (prefixes), accounts, and the failed-backup notice. Each user only receives updates for screens their permissions allow; the "عميل" tablet account receives none.
- **Broadcast immediately, no queue worker** (events are sent during the request, e.g. `ShouldBroadcastNow`). The load is small, so a queue worker isn't needed now; one can be added later without changing the events' content.

## Consequences

- **One more long-running process on the host:** Reverb runs as its own container in the Sail/Docker setup (TDR-007), started and restarted like the others.
- **Secure WebSockets:** the app is served over HTTPS (TDR-008), so Echo connects over `wss://`. The Nginx container must also proxy the WebSocket connection to Reverb, using the same mkcert certificate.
- **Private channels:** broadcasts carry customer data (names, mobiles), so channels are private and authorised by permission. The "عميل" tablet account must not receive staff lists.
- **Broadcasting without a queue:** an immediate broadcast throws an error if Reverb is unreachable. Broadcasts must therefore be sent **after the database transaction commits** and **any broadcast error must be caught and logged**, so the save always succeeds; that update is simply not pushed, and the list catches up on the next update or page load.
- Works fully on the studio LAN; no internet needed.

## Open points

None.
