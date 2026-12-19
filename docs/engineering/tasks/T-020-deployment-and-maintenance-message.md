# T-020 — Updates on the Studio Host and the Maintenance Message

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-018, T-019 |
| Related | T-019 (first install) |
| References | TDR-017 (whole, incl. step 8 and the message text, 2026-12-12); TDR-016 (backup before update, restore); TDR-013 (translations built on update); TDR-014 (Playwright against Sail before a release); TDR-018 (Reverb process); architecture.md §4 "Maintenance", §6 (TypeScript types regenerated), §8; design-system.md §4 – §5 |
| Design | [Maintenance message](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Maintenance) — screen designs canvas, added 2026-12-17. **Every state:** [T-020 · رسالة التحديث](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T020) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

There is no safe way to install a new version on the studio host. TDR-017's update steps aren't scripted, a failure would leave the app broken, and users see no maintenance message while it runs.

## WHY — why it matters, and why now

Every later change has to reach the studio through this flow (TDR-017). A failed update without rollback would stop the studio's work.

## HOW — how we will solve it

### Outcome

Zyad can install a new version on the studio host with one command that follows TDR-017's steps in order, shows an Arabic maintenance message while it runs, and rolls back to the previous version and the backup automatically if any step fails.

### Scope

In:
- An update script in the repo that runs the TDR-017 steps inside the Sail setup.
- Automatic rollback on failure.
- The Arabic maintenance page.
- A release checklist in `docs/engineering/`.

Out:
- First install on the host (T-019).
- The backup itself (T-018); this task only calls it.

### Data changes

None. The update runs migrations shipped by other tasks; it adds no tables.

### Steps

1. **Update script** in the repo, run on the host (on site or through the remote desktop app, TDR-017). Before step 1 it records the **current commit**, for rollback.
2. The script runs **exactly the TDR-017 steps, in order**, stopping at the first failure:
   1. Take a backup with the T-018 backup command (must succeed, otherwise the update doesn't start).
   2. Maintenance mode on (shows the maintenance message).
   3. `git pull` from the private repo (read-only deploy key).
   4. PHP dependencies, production only (no dev packages).
   5. Frontend dependencies and build — this also converts the Laravel translations for i18next (TDR-013) and regenerates the TypeScript types from the output DTOs (architecture.md §6).
   6. Database migrations.
   7. Rebuild Laravel caches (config, routes, views).
   8. Restart the Reverb and scheduler containers.
   9. Maintenance mode off.
3. **On failure** (TDR-017): stay in maintenance mode, **restore the database from the backup taken in step 1** (T-018 procedure), return the code to the recorded commit, rebuild for that commit, then leave maintenance mode only once the old version works again. The script prints which step failed.
4. **Maintenance message** (TDR-017): a maintenance page **in Arabic**, shown during every update, even outside working hours. Built as a static page (no Inertia, no database) using the design tokens and the bundled Noto Sans Arabic font, RTL, light/dark by the device setting (design-system.md). Text: «النظام قيد التحديث، برجاء الانتظار دقائق», with one English line under it (LTR inside the RTL page): "System is updating, please wait a few minutes."
5. **Devices during an update:** the tablet and the PCs that are open show the maintenance page on their next request and return to the app after the update (normal reload).
6. **Long-running processes:** step 8 restarts the Reverb and scheduler containers so they run the new code; on rollback they are restarted again on the old commit.
7. **Release checklist** in `docs/engineering/`: full check command passes (T-002); **Playwright suite passes against a Sail setup** (TDR-014, TDR-017); host has internet; then run the update script.
8. Tests:
   - Run the script against a Sail setup in development: a normal update completes all 9 steps; a forced failure (e.g. a broken migration) triggers the rollback and the old version and data come back.
   - Pest / Playwright: while in maintenance mode, every page shows the Arabic maintenance message (RTL) with its English line, including for a logged-in user and the "عميل" tablet.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Maintenance message text** (open question 1): «النظام قيد التحديث، برجاء الانتظار دقائق» with one English line under it: "System is updating, please wait a few minutes." Recorded in TDR-017.
- **Reverb and scheduler after an update** (open question 2): yes — new TDR-017 step 8 restarts the Reverb and scheduler containers after the caches are rebuilt; leaving maintenance mode becomes step 9. Recorded in TDR-017.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] One update script runs TDR-017's 9 steps in order, starting with a successful backup; Reverb and the scheduler run the new code afterwards.
- [ ] During the update every device sees the Arabic maintenance message.
- [ ] A failure in any step keeps maintenance mode on, restores the backup, returns to the previous commit and brings the old version back — tested.
- [ ] Translations and TypeScript types are rebuilt as part of the update.
- [ ] Release checklist written; it includes running Playwright against Sail before the update.
- [ ] Definition of Done (tasks/README.md) met.
