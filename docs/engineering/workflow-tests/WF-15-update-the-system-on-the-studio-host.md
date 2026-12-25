# WF-15 — Update the system in the studio

**تحديث النظام على جهاز الاستوديو**

| | |
|---|---|
| Category | Login, app frame and system pages (الدخول والإطار العام وصفحات النظام) |
| Workflow board | [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow |
| Who | super admin (runs the update); everyone with a screen open |
| Starts when | The old version runs on the Sail setup, with devices open. |
| Ends when | The new version runs with the same data, or the old one is back. |
| References | TDR-007; TDR-008; TDR-014; TDR-016; TDR-017; TDR-018; PRD 03 D3-59 |

## Goal

A new version is installed with a backup first; everyone sees the maintenance message meanwhile; if anything fails the old version and its data come back.

> This workflow never runs on the Herd development site. It needs a separate Sail setup with test data, never the studio's host or its data.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-010](../tasks/T-010-customer-entry-form.md) | The entry saved after the update | Done |
| [T-011](../tasks/T-011-waiting-list-add-photo-numbers.md) | The staff list that shows it live | To do |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | The role changes that must stay | Done |
| [T-018](../tasks/T-018-daily-backups.md) | The backup and the restore | Done |
| [T-019](../tasks/T-019-studio-host-setup.md) | The studio setup: Sail, HTTPS, Reverb, scheduler | To do |
| [T-020](../tasks/T-020-deployment-and-maintenance-message.md) | The update script and the maintenance page | To do |
| [T-035](../tasks/T-035-keep-role-changes-when-seeding-again.md) | Role changes kept after an update | To do |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | Super admin | Runs the update script | A backup is made first |
| 2 | Everyone | Opens or reloads any page | The maintenance message |
| 3 | Script | Installs, builds, migrates, restarts the services | Each step in order |
| 4 | Everyone | Reloads | The new version, with the same data and logins |
| 5 | Script | On a failure: restores the backup and the previous version | The old version works; the script names the failed step |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | The update starts only after a successful backup and runs its steps in order | TDR-017 | TC-01, TC-03 |
| AC-2 | Every device sees the maintenance message during the update | TDR-017 | TC-02 |
| AC-3 | After the update the data, role changes, live updates and backups still work | TDR-016; TDR-018; PRD 03 D3-59 | TC-01, TC-05, TC-06 |
| AC-4 | A failed step brings the old version and its data back | TDR-017 | TC-04 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | A normal update | Sail setup, one commit behind; an entry and a changed staff permission written down | 1. Run the script<br>2. Log in | The 9 steps in order; the entry and the permission are as they were | TDR-017; PRD 03 D3-59 | Sail setup |
| TC-02 | Devices during the update | A staff PC and the tablet open | 1. Press something on each during the update<br>2. Reload after it | «النظام قيد التحديث، برجاء الانتظار دقائق» with its English line; then the app returns | TDR-017 | Sail setup |
| TC-03 | Backup fails first | Sail setup; the backup made to fail | 1. Run the script | It stops; nothing was updated and the app works | T-020 step 2 | Sail setup |
| TC-04 | A step fails | Sail setup; a broken migration in the new commit | 1. Run the script | The maintenance page stays until the old version is back with its data; the script names the failed step | TDR-017; T-020 step 3 | Sail setup |
| TC-05 | Live updates after the update | Two devices, after TC-01 | 1. Save an entry on the tablet | It appears on the staff list without a reload | TDR-018 | Sail setup |
| TC-06 | The daily backup after the update | After TC-01 | 1. Check that the scheduler runs the new code and makes the next backup | The next result is saved | TDR-016; T-020 step 6 | Sail setup |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | رسالة التحديث — عربي وإنجليزي مع بعض | T-020 · رسالة التحديث | owner | Arabic, light, PC |
| DC-02 | الوضع الداكن | T-020 · رسالة التحديث | owner | Arabic, dark, PC |
| DC-03 | English (LTR) | T-020 · رسالة التحديث | owner | English, light, PC |
| DC-04 | عرض الموبايل | T-020 · رسالة التحديث | owner | Arabic, light, phone |

## Not covered here

- The first installation in the studio: T-019's own checklist.

## Open questions

None.
