# TDR-007 — Host Machine Runtime

| | |
|---|---|
| Status | Accepted (some items decided on site) |
| Date | 2026-12-09 |

## Context

The studio owner's PC hosts the app (it also runs Photoshop). The second PC and the tablet open it over the studio LAN by the host's internal IP / internal domain. The app must come back on its own after a restart.

## Decision

- **Host confirmed (2026-12-11, agreed with the studio owner):** the app runs on-prem on the studio owner's PC, the **master PC**. No dedicated server machine. Anyone in the studio may use the master PC; that is not a problem.
- **Windows signs in automatically** on the master PC after any restart (e.g. Windows Update), so WSL2, Docker Desktop and the app start on their own without anyone typing a Windows password.

- **Host OS:** the studio owner's PC runs **Windows**.
- **Runtime on the host: Laravel Sail (Docker)**, on **WSL2 + Docker Desktop**, latest compatible versions (TDR-001).
- The environment is set up on site, at the studio, when the system is installed.
- **WSL2 and Docker Desktop are added to Windows startup**, so the app starts with the PC.
- The app's port is published on the host's internal IP so every device on the studio network can reach it (details in TDR-008).
- **Development stays on Laravel Herd** (Zyad's preference for now). The host runs Sail; the difference is accepted (see Consequences).

## Alternatives considered

- **Laravel Herd on the host** — same tool as development, but its Windows docs (checked 2026-12-09) don't say whether sites can be reached from other LAN devices (by default `.test` maps to `127.0.0.1`), or whether it starts at boot / keeps running after logout.

## Points from research (2026-12-09)

- Laravel's docs describe Sail as an interface to Laravel's *development* Docker environment and say nothing about production use. The compose file will be adjusted for the studio (e.g. remove MySQL and other unused services, add `restart: unless-stopped`).
- Docker Desktop licence: free for businesses with fewer than 250 employees **and** under $10M annual revenue.
- WSL2 runs a Linux VM that uses RAM next to Photoshop.
- The SQLite file must live inside the Docker/WSL2 filesystem (named volume), not in a Windows folder, to avoid slow I/O and file-locking problems.

## Consequences

- **Windows "startup" runs at user sign-in, not at boot.** After a restart (e.g. Windows Update), the app is down until someone signs into Windows on the owner's PC, or Windows is set to sign in automatically.
- Development (Herd) and host (Sail) run different environments; issues that appear only on one are possible. Mitigation: the Playwright suite runs against a Sail setup before every release (TDR-014).

## Before go-live checklist

- On the host: test LAN access from the second PC and the tablet, start after reboot, and behaviour next to Photoshop (RAM).

## To be decided on site

- Windows version (10 / 11) and edition (Home / Pro) of the owner's PC; WSL2 / Docker Desktop requirements are checked against it.
