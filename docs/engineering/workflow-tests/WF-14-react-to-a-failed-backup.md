# WF-14 — Notice a failed backup and see it recover

**تنبيه فشل النسخة الاحتياطية لحد ما تنجح**

| | |
|---|---|
| Category | Login, app frame and system pages (الدخول والإطار العام وصفحات النظام) |
| Workflow board | [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow |
| Who | studio owner, super admin; staff (must not see it) |
| Starts when | The last backup succeeded; no banner. |
| Ends when | A new backup succeeded; the banner is gone. |
| References | PRD 03 D3-42, D3-43, D3-51; TDR-011; TDR-016; TDR-018; design-system.md DS-36 |

## Goal

When the daily backup fails, the people responsible see it at once and know which failure it is, and the notice goes away by itself after a good backup.

> Write down `system_status.last_backup` before the first case and put it back afterwards, as the end-to-end test does.

## Tasks it depends on

The workflow can be tested only when **every** task here is **Done** in the [task index](../tasks/README.md). The Status column repeats the index and changes together with it (rule 5 in the [README](README.md)).

| Task | What the workflow needs from it | Status |
|---|---|---|
| [T-007](../tasks/T-007-realtime-foundation.md) | Live updates | Done |
| [T-016](../tasks/T-016-activity-history.md) | The history rows | Done |
| [T-017](../tasks/T-017-roles-and-permissions-management.md) | A role with "See backup status" only | Done |
| [T-018](../tasks/T-018-daily-backups.md) | The backup and its result | Done |
| [T-021](../tasks/T-021-navigation-and-home-page.md) | The app shell | Done |
| [T-026](../tasks/T-026-failed-backup-notice.md) | The banner | Done |

## Steps

| # | Who | Does | Sees |
|---|---|---|---|
| 1 | System | The daily backup fails, or only its upload does | The result is saved |
| 2 | Owner | Works on any page | The banner appears by itself and says which case it is |
| 3 | Owner | Opens «سجل النشاط» | The «فشل النسخ الاحتياطي» row with the error |
| 4 | System | The next run succeeds | The banner disappears by itself |

## Acceptance criteria

| # | Criterion | Source | Proved by |
|---|---|---|---|
| AC-1 | The banner appears and disappears live, on every page | PRD 03 D3-42; TDR-018 | TC-01, TC-03, TC-07 |
| AC-2 | It says whether the copy or only the upload failed | PRD 03 D3-42; DS-36 | TC-01, TC-02, TC-07 |
| AC-3 | Only users with "See backup status" see it | PRD 03 D3-42, D3-43 | TC-04, TC-05 |
| AC-4 | A run that only uploads older copies doesn't clear a failed copy | TDR-016 | TC-06 |
| AC-5 | The failure is in the history | TDR-011 | TC-07 |

## Test cases

| ID | Case | Setup | Steps | Expected | Source | Method |
|---|---|---|---|---|---|---|
| TC-01 | The copy failed | Owner on any page; the failure simulated as in `tests/e2e/backup-notice.spec.ts` | 1. Save a failed result<br>2. Open two other pages | The banner appears without a reload: «فشلت آخر نسخة احتياطية (…). سيعيد النظام المحاولة تلقائيًا.» with the Cairo time, on every page | PRD 03 D3-42; DS-36 | Browser |
| TC-02 | Only the upload failed | Owner | 1. Save a result with a copy made and the upload waiting | The banner says the copy is on the computer and will be uploaded when the internet is back | DS-36 | Browser |
| TC-03 | Recovery | After TC-01 | 1. Save a successful result | The banner disappears without a reload | PRD 03 D3-42 | Browser |
| TC-04 | Who sees it | A failed result; owner, super admin, staff and "عميل" open | 1. Look at each | Owner and super admin see it; staff and "عميل" don't | PRD 03 D3-42 | Two browsers |
| TC-05 | A role with "See backup status" only | A QA role and account | 1. Log in during a failure | The banner shows, also on the "not allowed" page | PRD 03 D3-43; T-026 AC 3 | Browser |
| TC-06 | Upload-only run after a failed copy | None | 1. Run the T-026 and T-018 tests for this case | They pass | TDR-016 | Automated test |
| TC-07 | A real failed upload | The Google keys in `.env` empty | 1. Run `php artisan backup:database`<br>2. Open the history as the owner | The command says the upload failed and the local copy is kept; the banner shows the upload text; a «فشل النسخ الاحتياطي» row by «النظام» with the error | TDR-011; TDR-016; T-018 testing plan 2 | Browser |

## Design states

Each frame on the workflow board is one check: open the built screen in the same state and compare it with the frame (design-system.md DS-26, DS-31). The task board in *screens by task* has the exact starting data.

| ID | Frame | Board section | Role | Display |
|---|---|---|---|---|
| DC-01 | صاحب الاستوديو | T-026 · تنبيه فشل النسخة الاحتياطية | owner | Arabic, light, PC |
| DC-02 | مدير النظام | T-026 · تنبيه فشل النسخة الاحتياطية | super admin | Arabic, light, PC |
| DC-03 | الموظف ما بيشوفوش | T-026 · تنبيه فشل النسخة الاحتياطية | staff | Arabic, light, PC |
| DC-04 | الوضع الداكن | T-026 · تنبيه فشل النسخة الاحتياطية | owner | Arabic, dark, PC |
| DC-05 | English (LTR) | T-026 · تنبيه فشل النسخة الاحتياطية | owner | English, light, PC |
| DC-06 | عرض الموبايل | T-026 · تنبيه فشل النسخة الاحتياطية | owner | Arabic, light, phone |

## Not covered here

- Restoring a backup and the real upload to Google Drive: by hand, T-029.

## Open questions

None.
