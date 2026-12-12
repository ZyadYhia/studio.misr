# TDR-008 — Network: Internal Domain and HTTPS on the LAN

| | |
|---|---|
| Status | Accepted |
| Date | 2026-12-09 |
| Last updated | 2026-12-12 (certificate renewal reminder; T-023) |

## Context

The host (TDR-007) serves the app to the second PC and the tablet over the studio network. Copy-to-clipboard per field is a core feature (PRD 02 D2-7), and browsers only allow the Clipboard API in a secure context (HTTPS or `localhost`). Over plain HTTP from another device, copy would fail or need a deprecated fallback.

## Decision

- **HTTPS inside the studio network**, with a **local internal certificate** (a local certificate authority installed once on each studio device: the second PC, the tablet, and the host).
- **The app is opened by name**, e.g. `studio.lan`, not by IP.
- **Certificate tool: `mkcert`**, latest version (TDR-001). It creates the local certificate authority and the certificate for the app's name and IP.
- **HTTPS runs in its own container** on the host: an **Nginx** reverse proxy container (latest compatible version, TDR-001) in front of the app (inside the Sail/Docker setup) holds the certificate and forwards requests to the app.
- **Static IP for the host**, reserved in the studio router (DHCP reservation), so the address never changes after a restart.
- **Host visible to every studio device (2026-12-11):** the master PC's routing and network settings are configured so its IP is reachable from every device on the studio network (**internal network only — confirmed with Zyad; never from the internet**) — the second PC and the tablet — and the app opens on all of them:
  - Windows network profile on the master PC set to **Private** (Windows' "Public" profile blocks incoming connections from other devices).
  - Windows Firewall inbound rules allowing the app's HTTPS port and the Reverb `wss` port, **for the local network only**.
  - Docker Desktop publishes the Nginx (HTTPS) and Reverb ports on the master PC's network address so other devices reach them.
  - Tested from the second PC and the tablet before go-live.

## Consequences

- The certificate must cover the name (e.g. `studio.lan`) and also the host's static IP, so the app still works over HTTPS if a device has to fall back to the IP.
- The local certificate has an expiry date; it must be renewed before it runs out, and re-installed if the CA changes.
  **Renewal (decided with the user on 2026-12-12, T-023):** renew at least **one month (30 days)** before the expiry date. The reminder is the expiry date written in the install guide, which Zyad also puts in his own calendar; there is **no reminder feature inside the app**.
- The app must never be exposed to the internet: no port forwarding on the router.

## To be decided on site

- **How the name resolves:** a local DNS entry in the studio router (preferred, works for every device including the tablet) — depends on whether the router supports it. Fallback: `hosts` file on the PCs; the tablet can't edit `hosts`, so it would use the static IP.
- The exact name (`studio.lan` or another). Avoid `.local` (reserved for mDNS).

## Open points

None (router name support is decided on site, above).
