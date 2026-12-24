# T-026 — Failed-Backup Notice

| | |
|---|---|
| Status | Done |
| Type | Feature |
| Depends on | T-007, T-018, T-021 |
| Related | — |
| References | TDR-016 ("a notice is shown inside the system to the super admin and studio owner that a backup failed"); TDR-018 (live notice); architecture.md §4 "Backups"; schema.md `system_status`; design-system.md DS-13, §5 "Failed backup"; PRD 03 D3-42, D3-43 and the permission table ("See backup status") |
| Design | [Failed-backup banner](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-SystemPages) · [Banner in the shell (preview: "Show failed-backup notice")](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) — screen designs canvas, added 2026-12-17. **Every state:** [T-026 · تنبيه فشل النسخة الاحتياطية](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T026) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

When a backup fails or its upload is still waiting, nobody inside the system knows. TDR-016 requires a notice for the studio owner and the super admin; T-018 records the result in `system_status.last_backup` but shows nothing.

Split from T-018 on 2026-12-12: the backups themselves can run and protect the data without any screen, and the notice was planned on its own.

## WHY — why it matters, and why now

A backup that fails quietly gives no protection: the owner would only find out when they need a restore. The notice is what makes a failed backup visible early (TDR-016).

## HOW — how we will solve it

### Outcome

The studio owner and the super admin see a notice inside the system while the last backup failed or an upload is pending, live, and it disappears after the next fully successful run.

### Scope

In:
- The notice component and its place in the app shell.
- Who receives it, and the live update when the backup result changes.

Out:
- Running the backup and writing `system_status.last_backup` (T-018).

### Data changes

None. Reads `system_status` key `last_backup` written by T-018 (schema.md `system_status`).

### Steps

1. **When it shows** (TDR-016): while `last_backup.status` is failed or `last_backup.pending_upload` is true; it disappears after the next fully successful run.
2. **Who sees it** (TDR-016): the **studio owner and the super admin** only. Controlled by the permission **"See backup status"** (D3-43), seeded with PRD 03's table (T-004). Staff and "عميل" never see it or receive its broadcasts.
3. **Where it appears** (D3-42): a banner at the top of **every page** in the app shell (T-021).
4. **Style** (DS-13, design-system.md §5): the "failed backup" status colour (soft red badge), never a solid button colour. Text translated in `lang/ar` and `lang/en` (TDR-013).
5. **Layers** (architecture.md §6): the shell's shared data reads the backup status through a service contract → `SystemStatusRepositoryContract` → repository, and passes it to the page as an output DTO.
6. **Live update** (TDR-018): after T-018's backup command saves the result, it is broadcast on the backup-status channel (T-007), so open owner / super admin screens show or hide the notice at once.
7. Tests: Pest for visibility per role and per result (failed, pending upload, success), channel authorisation; Vitest for the notice component; Playwright: a failed backup is simulated → the owner sees the notice, staff don't → a successful run clears it.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Where and who** (open question 1): a soft red banner at the top of every page in the app shell, for users with a new permission **"See backup status"** (studio owner and super admin). Recorded in PRD 03 D3-42, D3-43 and the permission table, and in TDR-016.

**Decided while building (2026-12-23, with the user):**

- **Banner texts** (step 4): the canvases disagreed (Main prototype: one combined text; System pages artboard: two texts). The banner uses the **two texts** of the System pages design: the copy itself failed (with its time), or the copy was made and only its upload waits. Recorded in design-system.md DS-36 and PRD 03 D3-42; the Main prototype's text is brought in line in the canvases.
- **Time in the failed text** (step 4): Cairo time; «اليوم 3:00 ص» / "today 3:00 AM" for today, otherwise «2026-12-20 3:00 ص» / "2026-12-20 3:00 AM" (the D3-53 pattern). Recorded in DS-36.
- **Telling the two cases apart** (step 1): T-018's `last_backup` couldn't (a failed copy with an older copy still waiting looked like a waiting upload). The backup service now also stores **`copy_made`**; a row without it is read as true. A small change to T-018's writer, moved into this task. Recorded in TDR-016 and schema.md.
- **Live-update event** (step 6): `App\Events\BackupStatusChanged`, named `backup.status_changed`, on `backup-status`, with the `system_status` row ID, after **every** saved result (success too). Recorded in TDR-018.

**Decided in the review of PR #33 (2026-12-24, with the user):**

- **An upload-only run after a failed copy** (step 1): it is not a "fully successful run". The banner keeps the failed text until a new copy is made and uploaded. Recorded in TDR-016 and schema.md.

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [x] The notice shows to owner and super admin only, while the last backup failed or an upload is pending — tested (`tests/Feature/Backup/BackupNoticeTest.php`: per role and per result — failed, upload waiting, copy failed with an older copy waiting, success, no backup yet; channel authorisation per role in `tests/Feature/Broadcasting/ChannelAuthorizationTest.php`; Vitest `backup-notice.test.tsx`).
- [x] It appears and disappears live, and clears after a successful run — tested (`tests/e2e/backup-notice.spec.ts` against Reverb; the broadcast after every saved result in `tests/Feature/Backup/BackupTest.php`).
- [x] The banner is on every page, controlled by "See backup status" — tested (`BackupNoticeTest.php`: every menu screen and the 403 page, and a later-created role with only that permission; Playwright on two pages).
- [x] Definition of Done (tasks/README.md) met: `composer check`, `npm run build` and `npm run test:e2e` pass (2026-12-23); every state on the T026 board checked on the local site (owner, super admin on accounts, staff, dark, English, phone width).
