# T-014 — Editing Entries and Correcting Photo Numbers

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-011, T-012, T-013, T-025 |
| Related | T-010 (validation rules reused), T-016 (shows the edit history) |
| References | PRD 00 D9, D10, D12; PRD 01 D1-8, D1-10 – D1-15, D1-32 – D1-37; PRD 02 D2-4, D2-10, D2-15, D2-16, D2-23, D2-24, D2-35 – D2-37, D2-43, D2-44; PRD 03 D3-4 – D3-7, D3-24, permission table (edit / correct rows); architecture.md §5 (time windows, optimistic locking), §6; design-system.md DS-22, DS-23; schema.md `entries.version`, `entries.created_at`, `photo_numbers.assigned_by`, `photo_numbers.created_at`; TDR-010, TDR-011, TDR-018; design-system.md DS-30 (photo number field) |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas, added 2026-12-17. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task (each state, dark, English, phone width). **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

A saved entry or photo number can't be changed. Staff can't fix a mistake within 10 minutes, and the studio owner can't edit any data at any time, as PRD 00 D9, D10 and PRD 02 D2-4, D2-35 allow; two people editing the same entry could overwrite each other (D2-37).

## WHY — why it matters, and why now

Customers spot mistakes after saving (PRD 00 D10), and a wrong photo number makes search return the wrong caption. Edits must be recorded and protected from overwriting before staff rely on the data (PRD 02 D2-36, D2-37).

## HOW — how we will solve it

### Outcome

Staff can fix an entry within 10 minutes of saving it, and correct a photo number they added within 10 minutes. The studio owner (and super admin) can edit any data on an entry at any time. Every edit is recorded, and two people can't overwrite each other.

### Scope

In:
- Edit screen for an entry, opened from search results and the lists.
- The "check your data" banner and the confirmation modal on the edit screen, reused from T-010 (added 2026-12-16).
- Staff 10-minute edit window; staff 10-minute photo-number correction; owner / super admin edits at any time.
- Optimistic locking, activity log with old / new values, live updates.

Out:
- Viewing the edit history (T-016).
- Deleting entries: no route, no button, for anyone (PRD 00 D12, D3-7, TDR-010).

### Data changes

None. Writes `entries` (including `version`), `photo_numbers` and, for print-status edits, `print_events` through T-025's service (schema.md).

### Steps

1. **Permissions** (PRD 03 table): "Edit entry data (within 10 min)" for staff; "Edit entry data (any time)" for owner / super admin; same split for photo-number correction. Checked in Form Requests / policies on the server (architecture.md §5); the UI only hides what the user can't do.
2. **Staff edit window** (D1-8, D2-10, D3-4): staff can edit an entry's data only within **10 minutes** of `entries.created_at`. **Any** staff member can do it (tablet entries have no staff creator). Measured as a duration on stored UTC times, with the server clock.
3. **Staff photo-number correction** (D2-4, D3-5): the staff member who added a photo number (`assigned_by`) can correct it within **10 minutes** of `photo_numbers.created_at`. After that, only the owner / super admin.
4. **Owner / super admin edits** (D2-35): name, extra info 1 and 2, mobile, photo number(s), number of photos and print status, at any time. A print-status change goes through T-025's service so it still writes a `print_events` row. **Changed (2026-12-25, D2-53, DS-39):** the print status is shown and changed **for each photo number** (one control per photo; a single control when there is one), with one `print_events` row per photo changed. Correcting a photo number keeps its status.
4b. **Number of photos** (D2-44): editable by staff within the 10-minute window (step 2) and by owner / super admin at any time. It can't be set lower than the number of photo numbers already added (refused in the service with a clear message). Raising it on an entry that had all its photo numbers sends it back to the "waiting for photo number" list (D2-15) and out of "ready for printing".
4c. **No removal** (D2-43): there is no route or button to remove a photo number from an entry, for anyone; a wrong one is only corrected.
5. **Validation:** the same rules as entry (PRD 01 D1-10 – D1-15), shared with T-010's Form Requests, not copied. A corrected photo number uses the prefix dropdown (joined prefix + number field, design-system.md DS-30) + number part, saved as typed (D2-16, D2-23); the new `full_number` is written at save time.
5b. **Check banner and confirmation modal** (PRD 01 D1-32 – D1-37, DS-22, DS-23) — **added 2026-12-16:** the edit screen shows the same information banner above the form, and "حفظ" opens the same confirmation modal as T-010 (reused component, not copied): name, mobile, extra info 1 and 2, empty ones hidden. "تأكيد" sends the save; "رجوع للتعديل" closes it and keeps the changes unsaved on screen.
6. **Optimistic locking** (D2-37, architecture.md §5): every save sends the `version` it started from. If someone saved in between, the save is refused, the user sees the warning that the entry was just changed by someone else, and the screen reloads the latest data. `version` +1 on success.
7. **Layers:** Form Request → controller → `EntryService` / `PhotoNumberService` (contracts) → repositories, in one transaction with the activity row.
8. **Activity log** (D2-36, D3-24): every edit and correction recorded with **old value, new value, who, when** through `ActivityLogService`.
9. **Live updates** (TDR-018): broadcast after commit so lists, search results and open edit screens refresh.
10. Tests: Pest for the 10-minute boundaries (9:59 allowed, 10:01 refused) for entry edits and photo-number corrections, "same staff member" rule for corrections, owner / super admin any time, validation reuse, stale-version refusal, print-status edits writing `print_events`, number-of-photos rules (not below the added photo numbers; raising it returns the entry to the waiting list), the status of one photo of several, no delete route and no photo-number removal route, activity old / new values, broadcasts; Vitest for the edit form, the banner, the confirmation modal and the warning; Playwright for: staff edits within 10 minutes; two browsers edit the same entry → second save refused with the warning.

**Added (2026-12-21, T-016):** (1) the edit screen gets the **"history" link** of PRD 03 D3-36 («السجل»), shown only to users with "View edit history" (`activity_log.view`), opening `/activity?entry={id}` (built in T-016); tested shown / hidden. (2) The action keys this task records get translations in `lang/ar/activity.php` / `lang/en/activity.php` and are put in their groups (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016): entry edits in «تعديل بيانات» / "Entry edited", photo number corrections in «تصحيح رقم صورة» / "Photo number corrected". Changed fields in old / new values get a field translation there too. (3) The Playwright flow of T-016 step 9 ("staff edits an entry → the owner sees the edit with old and new values in the activity history") is added to `tests/e2e/activity.spec.ts`.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Removing a photo number** (open question 1): never; a wrong photo number is only **corrected**. Recorded in PRD 02 D2-43.
- **Changing the number of photos** (open question 2): allowed under the same rules as other entry data — staff within 10 minutes, owner / super admin any time; never lower than the photo numbers already added; raising it on a complete entry sends it back to the waiting list. Recorded in PRD 02 D2-44 (and D2-35 updated).

## Open questions (answer before starting)

None. All answered on 2026-12-12 (see above).

## Acceptance criteria

- [ ] Staff edit entry data only within 10 minutes of saving; any staff member can — tested at the boundaries.
- [ ] Staff correct only photo numbers they added, within 10 minutes — tested.
- [ ] Owner / super admin edit any field at any time — tested.
- [ ] Owner / super admin change the print status of each photo on its own (D2-53) — tested.
- [ ] Edit screen shows the check banner; saving goes through the confirmation modal ("تأكيد" saves, "رجوع للتعديل" saves nothing) — tested.
- [ ] Concurrent save refused with the warning and fresh data — tested (Pest + Playwright).
- [ ] Number of photos editable under the same rules, never below the photo numbers already added; raising it returns a complete entry to the waiting list — tested.
- [ ] Every edit logged with old / new values, who, when; no delete route and no way to remove a photo number exists — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-25** — Print status per photo on the edit screen (step 4). Requested by the user. Specs: PRD 02 D2-35, D2-53; design-system.md DS-39.
- **2026-12-16** — Added the "برجاء التأكد من صحة البيانات المدخلة" banner and the confirmation modal (reused from T-010) to the edit screen; saving happens on "تأكيد" (step 5b). Specs: PRD 01 D1-32 – D1-37; design-system.md DS-22, DS-23.

