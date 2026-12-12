# T-019 — Studio Host Setup: Sail, Nginx + mkcert, Reverb, Scheduler, LAN

| | |
|---|---|
| Status | To do |
| Type | Feature — foundation |
| Depends on | T-001, T-006, T-007, T-018 |
| Related | T-023 (certificate renewal) |
| References | TDR-007 (whole), TDR-008 (whole), TDR-018 (Reverb container, `wss`), TDR-016 (restore test), TDR-017 (deploy key, remote desktop), TDR-014 (Playwright against Sail), TDR-006 (named volume); architecture.md §1, §7, §8; PRD 03 D3-29, D3-35 |

## WHAT — the problem

The app only runs on the development PC. The studio's master PC has no Docker / Sail setup, no HTTPS on the LAN, no `wss` for live updates, no scheduler, and the second PC and tablet can't reach it (TDR-007, TDR-008).

## WHY — why it matters, and why now

The studio can only use the app once it runs on the master PC and comes back on its own after a restart (TDR-007). Copy to clipboard needs HTTPS on the other devices (TDR-008).

It comes now in the build order because T-020, T-023 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

The app runs on the studio's master PC inside Docker (Sail on WSL2), served over HTTPS as `studio.lan` (or the decided name), with live updates over `wss://` and the daily backup scheduler running, reachable from the second PC and the tablet, and coming back on its own after any restart.

### Scope

In (in the repo):
- The Docker Compose setup for the studio: app, Nginx (TLS), Reverb, scheduler; SQLite in a named volume; `restart: unless-stopped`.
- Nginx config for HTTPS and the WebSocket proxy to Reverb.
- A production `.env` example (no secrets) and a written install guide in `docs/engineering/`.

In (on site, at the studio):
- Windows, WSL2, Docker Desktop, auto sign-in and startup, network and firewall, static IP, name resolution, mkcert CA on every device, first install and seeding, go-live checklist.

Out:
- The update flow and the maintenance message (T-020).

### Data changes

None. The SQLite database lives in a Docker named volume (TDR-006, TDR-007).

### Steps

#### In the repo

1. **Compose for the studio** (TDR-007): start from Sail's compose file; remove MySQL and every unused service; add `restart: unless-stopped` to every service; latest compatible images (TDR-001).
2. **SQLite in a Docker named volume** (TDR-006, TDR-007): never in a Windows folder. WAL, busy timeout and foreign keys as in development (T-001).
3. **Nginx container** (TDR-008): latest compatible image; holds the mkcert certificate and key (mounted, not committed); serves HTTPS on the published port and forwards to the app; HTTP redirects to HTTPS.
4. **Reverb container** (TDR-018): Reverb runs as its own service; Nginx proxies the WebSocket connection to it over **`wss://`** with the same certificate. Echo's host / port / scheme come from `.env`.
5. **Scheduler container** (architecture.md §7): runs Laravel's scheduler (`schedule:work`), so the daily backup (T-018) runs without a Windows scheduled task.
6. **Production settings:** `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://<name>`, database sessions, display time zone `Africa/Cairo`. A `.env.studio.example` lists every key (seeder accounts, Google backup, Reverb) without values.
7. **Install guide** in `docs/engineering/` covering every on-site step below, so the setup can be repeated (e.g. a new master PC).

#### On site

8. **Check the PC** (TDR-007 "decided on site"): record the Windows version and edition in TDR-007; check WSL2 / Docker Desktop requirements against it.
9. **Install WSL2 + Docker Desktop** (latest compatible), both added to **Windows startup**; **Windows signs in automatically** after any restart (TDR-007).
10. **Network** (TDR-008):
    - Static IP for the master PC by **DHCP reservation** in the router.
    - Windows network profile **Private**.
    - Windows Firewall inbound rules for the HTTPS port and the Reverb `wss` port, **local network only**.
    - Docker Desktop publishes the Nginx and Reverb ports on the master PC's network address.
    - **No port forwarding on the router**: never reachable from the internet.
11. **Name** (TDR-008): decide the exact name (not `.local`) and how it resolves — router DNS entry (preferred) or `hosts` file on the PCs with the tablet on the static IP. Record the answer in TDR-008.
12. **Certificate** (TDR-008): `mkcert` creates the local CA and a certificate for the **name and the static IP**; install the CA on the master PC, the second PC and the tablet. Write the certificate's expiry date in the install guide (renew before it runs out).
13. **Code and first install** (TDR-017): clone the private repo with a **read-only deploy key**; production composer install (no dev packages); frontend build; migrate; seed (first super admin and "عميل" account from `.env`, D3-29, D3-35); fill the Google backup credentials.
14. **Remote desktop app** (TDR-017) for remote updates: strong password; unattended access only if needed.

#### Go-live checklist

15. Run the **Playwright suite against this Sail setup** (TDR-014, TDR-007).
16. From the **second PC** and the **tablet**: open the app by name over HTTPS with no certificate warning; log in; **copy to clipboard** works (secure context, TDR-008); a change on one device appears live on another (`wss`).
17. **Restart the master PC**: Windows signs in, Docker and all containers come back, the app opens from the other devices with nobody touching the master PC.
18. **Next to Photoshop:** check RAM use with Photoshop open (TDR-007).
19. **Backup and restore** (TDR-016): run a backup, see it in the owner's Google Drive, then **restore it once** using the T-018 procedure and check the data.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

None in the repo part. On-site items (Windows version / edition, name resolution, exact name) are decided at the studio (TDR-007, TDR-008) and recorded there.

## Acceptance criteria

- [ ] The compose setup has app, Nginx, Reverb and scheduler, all `restart: unless-stopped`; no unused services; SQLite in a named volume.
- [ ] The app opens over HTTPS by name (and by static IP) from the second PC and the tablet with no certificate warning.
- [ ] Live updates work between devices over `wss://`; copy to clipboard works on the other devices.
- [ ] After a restart, the app is back with nobody signing in by hand.
- [ ] The app is not reachable from the internet (no router port forwarding).
- [ ] The scheduler runs the daily backup; a restore was tested once on the host.
- [ ] The Playwright suite passes against the Sail setup.
- [ ] Install guide written; on-site decisions recorded in TDR-007 / TDR-008; no secrets in git.
- [ ] Definition of Done (tasks/README.md) met.
