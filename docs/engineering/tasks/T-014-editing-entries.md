# T-014 — Editing Entries and Correcting Photo Numbers

| | |
|---|---|
| Status | Done |
| Last groomed | 2026-12-29 |
| Type | Feature |
| Depends on | T-011, T-012, T-013, T-025 |
| Related | T-010 (validation rules reused), T-015 (the printing report shows edited names and numbers), T-016 (shows the edit history) |
| References | PRD 00 D9, D10, D12; PRD 01 D1-8, D1-10 – D1-15, D1-32 – D1-38; PRD 02 D2-3, D2-4, D2-10, D2-14 – D2-16, D2-23, D2-24, D2-35 – D2-37, D2-39, D2-42 – D2-44, D2-49, D2-50, D2-53 – D2-55, D2-57, D2-59; PRD 03 D3-4 – D3-7, D3-24, D3-36, D3-51, permission table (edit / correct rows); architecture.md §4 (screen URLs), §5 (time windows, optimistic locking), §6; design-system.md DS-22, DS-23; schema.md `entries.version`, `entries.created_at`, `photo_numbers.assigned_by`, `photo_numbers.created_at`; TDR-010, TDR-011, TDR-018; design-system.md DS-30 (photo number field), DS-39 – DS-41, DS-44 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas, added 2026-12-17. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task (each state, dark, English, phone width). **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). **Changed 2026-12-29 (D2-59):** «تعديل» in the waiting list and on a search result with an own recent number; the screen with only the own number open; the unsaved-changes question; «حفظ» off until something changes; the duplicate warning on a changed number; the emptied-number error. Approved by the user on 2026-12-29. |

## WHAT — the problem

A saved entry or photo number can't be changed. Staff can't fix a mistake within 10 minutes, and the studio owner can't edit any data at any time, as PRD 00 D9, D10 and PRD 02 D2-4, D2-35 allow; two people editing the same entry could overwrite each other (D2-37).

## WHY — why it matters, and why now

Customers spot mistakes after saving (PRD 00 D10), and a wrong photo number makes search return the wrong caption. Edits must be recorded and protected from overwriting before staff rely on the data (PRD 02 D2-36, D2-37).

## HOW — how we will solve it

### Outcome

Staff can fix an entry within 10 minutes of saving it, and correct a photo number they added within 10 minutes. The studio owner (and super admin) can edit any data on an entry at any time. Every edit is recorded, and two people can't overwrite each other.

### Scope

In:
- Edit screen for an entry, opened from search results and ~~the lists~~ **Changed (2026-12-29):** the "waiting for photo number" list, not the ready list (D2-59 a). The «تعديل» button on both is built here, and the «التعديل لصاحب الاستوديو» text on a search result.
- The "check your data" banner and the confirmation modal on the edit screen, reused from T-010 (added 2026-12-16).
- Staff 10-minute edit window; staff 10-minute photo-number correction; owner / super admin edits at any time.
- **Added (2026-12-29):** adding a missing photo number from the edit screen; the unsaved-changes question (D2-59 f, h).
- Optimistic locking, activity log with old / new values, live updates.

Out:
- Viewing the edit history (T-016).
- Deleting entries: no route, no button, for anyone (PRD 00 D12, D3-7, TDR-010).

### Data changes

None. Writes `entries` (including `version`), `photo_numbers` and, for print-status edits, `print_events` through T-025's service (schema.md).

### Steps

1. **Permissions** (PRD 03 table): "Edit entry data (within 10 min)" for staff; "Edit entry data (any time)" for owner / super admin; same split for photo-number correction. Checked in Form Requests / policies on the server (architecture.md §5); the UI only hides what the user can't do. **Added (2026-12-29, D2-59 b, i):** the existing permissions `entries.edit_recent`, `entries.edit_any`, `photo_numbers.correct_own_recent`, `photo_numbers.correct_any`, with new methods in `EntryPolicy` and `PhotoNumberPolicy`. Each part of the save is checked by its own permission: data and number of photos, each corrected number, each added number (`photo_numbers.add`), print status (`entries.edit_any` with `entries.mark_printed`). Without "See customer mobile" the mobile is neither sent to the page nor changed by the save.
2. **Staff edit window** (D1-8, D2-10, D3-4): staff can edit an entry's data only within **10 minutes** of `entries.created_at`. **Any** staff member can do it (tablet entries have no staff creator). Measured as a duration on stored UTC times, with the server clock. **Added (2026-12-29, D2-59 c):** the open screen does not lock itself when the time runs out; the server refuses the save, and the user gets the "time ran out" sentence on the edit screen, not the 403 page.
3. **Staff photo-number correction** (D2-4, D3-5): the staff member who added a photo number (`assigned_by`) can correct it within **10 minutes** of `photo_numbers.created_at`. After that, only the owner / super admin. **Added (2026-12-29, D2-59 b):** this window stands alone: when the entry's own 10 minutes are over, the screen opens with only these numbers unlocked.
4. **Owner / super admin edits** (D2-35): name, extra info 1 and 2, mobile, photo number(s), number of photos and print status, at any time. A print-status change goes through T-025's service so it still writes a `print_events` row. **Changed (2026-12-25, D2-53, DS-39):** the print status is shown and changed **for each photo number** (one control per photo; a single control when there is one), with one `print_events` row per photo changed. Correcting a photo number keeps its status. **Added (2026-12-29):** a correction updates the same `photo_numbers` row and keeps its `print_status`, `assigned_by` and `created_at`, so neither the 10 minutes nor the day in the ready list (D2-41) start again. D2-42 applies: while a number is missing, printed photos can only be set back. `PrintStatusService::change` checks and raises the version in its own transaction; it gets a form that runs inside the edit's transaction, so one save raises `version` once.
4b. **Number of photos** (D2-44): editable by staff within the 10-minute window (step 2) and by owner / super admin at any time. It can't be set lower than the number of photo numbers already added (refused in the service with a clear message). Raising it on an entry that had all its photo numbers sends it back to the "waiting for photo number" list (D2-15) and out of "ready for printing".
4c. **No removal** (D2-43): there is no route or button to remove a photo number from an entry, for anyone; a wrong one is only corrected. **Added (2026-12-29, D2-59 f):** a saved number sent empty is refused with its text under the field.
4d. **Adding a missing number** (added 2026-12-29, D2-59 f): the empty fields are optional and shown to users with "Add photo number"; they are saved with the `SavesPhotoNumbers` trait. All filled → ready for printing; any empty → stays waiting.
5. **Validation:** the same rules as entry (PRD 01 D1-10 – D1-15), shared with T-010's Form Requests, not copied. A corrected photo number uses the prefix dropdown (joined prefix + number field, design-system.md DS-30) + number part, saved as typed (D2-16, D2-23); the new `full_number` is written at save time. **Added (2026-12-29):** `ValidatesCaption` and `resources/js/lib/caption-rules.ts` are reused. A prefix must be in the settings, or be the one the same number was saved with (D2-59 g). The duplicate-today warning shows only under a number corrected or added here (D2-50).
5b. **Check banner and confirmation modal** (PRD 01 D1-32 – D1-37, DS-22, DS-23) — **added 2026-12-16:** the edit screen shows the same information banner above the form, and "حفظ" opens the same confirmation modal as T-010 (reused component, not copied): name, mobile, extra info 1 and 2, empty ones hidden. "تأكيد" sends the save; "رجوع للتعديل" closes it and keeps the changes unsaved on screen. **Added (2026-12-29, D2-59 d, h):** «حفظ» is off until something changes; after saving the screen stays with «تم حفظ التعديلات» for 5 seconds; a failed save shows the alert of D1-38 and keeps what was typed; «رجوع» with unsaved changes asks first, then returns to the screen it was opened from.
6. **Optimistic locking** (D2-37, architecture.md §5): every save sends the `version` it started from. If someone saved in between, the save is refused, the user sees the warning that the entry was just changed by someone else, and the screen reloads the latest data. `version` +1 on success. **Added (2026-12-29, D2-59 e):** the open screen shows the warning and the latest data as soon as the other person saves, and drops what was typed; the check at save time stays for a screen cut off from live updates.
7. **Layers:** Form Request → controller → `EntryService` / `PhotoNumberService` (contracts) → repositories, in one transaction with the activity row. **Added (2026-12-29):** `GET /entries/{entry}/edit` (`entries.edit`) and `PUT /entries/{entry}` (`entries.update`); one save for data, numbers and print status, all or nothing (D2-59 d). `EntryRepository` and `PhotoNumberRepository` and their contracts get the update methods.
8. **Activity log** (D2-36, D3-24): every edit and correction recorded with **old value, new value, who, when** through `ActivityLogService`.
9. **Live updates** (TDR-018): broadcast after commit so lists, search results and open edit screens refresh. **Added (2026-12-29):** one `App\Events\EntryUpdated` (`entry.updated`) per save and one `activity.recorded` for its rows (`recordMany()`). Add it to the waiting list, the ready list, search and the customer form's today's numbers; to the printing report too when T-015 is built, otherwise T-015 adds it.
10. Tests: Pest for the 10-minute boundaries (9:59 allowed, 10:01 refused) for entry edits and photo-number corrections, "same staff member" rule for corrections, owner / super admin any time, validation reuse, stale-version refusal, print-status edits writing `print_events`, number-of-photos rules (not below the added photo numbers; raising it returns the entry to the waiting list), the status of one photo of several, no delete route and no photo-number removal route, activity old / new values, broadcasts; Vitest for the edit form, the banner, the confirmation modal and the warning; Playwright for: staff edits within 10 minutes; two browsers edit the same entry → second save refused with the warning. **Added (2026-12-29):** also for an own number after the entry's 10 minutes (and a colleague's locked), a time that runs out before the save, a corrected number keeping status and `created_at`, a removed prefix kept for its own number and refused for another, an emptied number, a number added here, one `version` step and nothing saved when one part is refused, each missing permission (mobile kept), one event per save, «تعديل» shown and hidden in both lists, the unsaved-changes question, and Playwright for the other person's change showing at once.

**Added (2026-12-21, T-016):** (1) the edit screen gets the **"history" link** of PRD 03 D3-36 («السجل»), shown only to users with "View edit history" (`activity_log.view`), opening `/activity?entry={id}` (built in T-016); tested shown / hidden. (2) The action keys this task records get translations in `lang/ar/activity.php` / `lang/en/activity.php` and are put in their groups (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016): entry edits in «تعديل بيانات» / "Entry edited", photo number corrections in «تصحيح رقم صورة» / "Photo number corrected". Changed fields in old / new values get a field translation there too. (3) The Playwright flow of T-016 step 9 ("staff edits an entry → the owner sees the edit with old and new values in the activity history") is added to `tests/e2e/activity.spec.ts`.

## Decisions taken while planning

Open questions answered with the user on 2026-12-12 and recorded in the specs:

- **Removing a photo number** (open question 1): never; a wrong photo number is only **corrected**. Recorded in PRD 02 D2-43.
- **Changing the number of photos** (open question 2): allowed under the same rules as other entry data — staff within 10 minutes, owner / super admin any time; never lower than the photo numbers already added; raising it on a complete entry sends it back to the waiting list. Recorded in PRD 02 D2-44 (and D2-35 updated).

Decided with the user on 2026-12-29 while grooming; recorded in PRD 02 D2-59 unless named:

- **Own number after the entry's 10 minutes:** the button shows and only that number is open (b).
- **«تعديل»** is in search and the waiting list, not in the ready list (a).
- **Someone else saves meanwhile:** warning and latest data at once; what was typed is lost (e; TDR-018).
- **Missing numbers** can be added from the edit screen (f).
- **Time runs out on the open screen:** the fields stay open and the save is refused (c).
- **An emptied number** blocks the save with its own text (f).
- **«رجوع» with unsaved changes** asks first (h; design-system.md DS-44).
- **«حفظ»** is off until something changes (d).
- **A removed prefix** stays only for the number saved with it (g).
- **Duplicate-today warning** only under a number corrected or added (D2-50).
- **Missing permissions:** each part by its own; a hidden mobile stays as saved (i).
- **URLs** and one save for everything (d; architecture.md §4).

**Decided while building (2026-12-29, with the user)**, recorded in PRD 02 D2-59 j – m:

- **The countdown reaches zero:** the time line says «الوقت خلص» in place of the minutes left; the fields stay open.
- **Own numbers with different ends:** the line gives the earliest one.
- **A role that corrects numbers but doesn't edit data:** its own sentence.
- **Entered by a staff account:** the account's name, without «(التابلت)».

## Open questions (answer before starting)

None. All answered on 2026-12-12 and 2026-12-29 (see above).

## Acceptance criteria

- [x] Staff edit entry data only within 10 minutes of saving; any staff member can — tested at the boundaries. *Proof:* `EditEntryTest` "until 9:59, whoever saved the entry", "refuses staff at 10:01".
- [x] Staff correct only photo numbers they added, within 10 minutes — tested. *Proof:* `EditEntryTest` "their own number until 9:59", "refuses staff at 10:01", "a colleague's number".
- [x] Owner / super admin edit any field at any time — tested. *Proof:* `EditEntryTest` "opens everything" and "saves for the owner and the super admin at any time", "correct any number at any time".
- [x] Owner / super admin change the print status of each photo on its own (D2-53) — tested. *Proof:* `EditEntryTest` "changes one photo of several, with a print event"; Vitest `entries/edit` "changes one photo of several".
- [x] Edit screen shows the check banner; saving goes through the confirmation modal ("تأكيد" saves, "رجوع للتعديل" saves nothing) — tested. *Proof:* Vitest `entries/edit` "has the entry, who entered it, the banner and the time left", "goes through the review: back keeps what is typed and saves nothing".
- [x] Concurrent save refused with the warning and fresh data — tested (Pest + Playwright). *Proof:* `EditEntryTest` "refuses a save that started from an older version"; `edit.spec.ts` "the second of two saves is refused and shows the first".
- [x] Number of photos editable under the same rules, never below the photo numbers already added; raising it returns a complete entry to the waiting list — tested. *Proof:* `EditEntryTest` "the number of photos"; `edit.spec.ts` "the owner raises the number of photos: the entry waits again".
- [x] Every edit logged with old / new values, who, when; no delete route and no way to remove a photo number exists — tested. *Proof:* `EditEntryTest` "logs only the changed fields, with old and new values, who and when", "has no route that deletes an entry or removes a photo number"; `activity.spec.ts` "staff edit an entry and the owner sees the old and new values in its history".
- [x] **Added (2026-12-29):** «تعديل» shows in search and the waiting list only when the user can change something on the entry; «رجوع» returns to the same screen, and asks first when changes are not saved — tested. *Proof:* `EditEntryTest` "«تعديل» on the lists", "goes back to the list it was opened from"; Vitest `search`, `entries/waiting`; `edit.spec.ts` "go back to it", "leaving with unsaved changes asks first".
- [x] **Added (2026-12-29):** after the entry's 10 minutes, a staff member can change only the numbers they added less than 10 minutes ago; a save after the time ran out is refused with the sentence of the design — tested. *Proof:* `EditEntryTest` "leaves only the own recent numbers open after that"; Vitest `entries/edit` "leaves only the own number open, and sends only it", "locks the fields when the time ran out before the save".
- [x] **Added (2026-12-29):** another person's save shows the warning and the latest data on the open edit screen at once — tested (Playwright). *Proof:* `edit.spec.ts` "another person's save shows at once on the open screen".
- [x] **Added (2026-12-29):** one save changes everything or nothing; «حفظ» is off until something changes; a failed save keeps what was typed — tested. *Proof:* `EditEntryTest` "one save"; Vitest `entries/edit` "is off until something changes", "keeps what is typed when the save fails".
- [x] **Added (2026-12-29):** a missing number can be added; a saved number can't be emptied; a removed prefix stays only for its own number; the duplicate-today warning shows only under a changed number — tested. *Proof:* `EditEntryTest` "adding a missing number", "refuses an emptied number", "keeps a removed prefix for the number saved with it only"; Vitest `entries/edit` "warns only under a changed number used today".
- [x] **Added (2026-12-29):** a part without its permission is hidden and refused by the server, and a hidden mobile stays as saved — tested. *Proof:* `EditEntryTest` "hides the mobile", "keeps the saved mobile of a user who cannot see it", the "is refused without" tests; Vitest `entries/edit` "hides each part without its permission".
- [x] Definition of Done (tasks/README.md) met. *Proof:* `composer check` parts, `npm run build` and `npm run test:e2e` pass; the 14 states of the T-014 board compared with the built screens.

## Change log

- **2026-12-29** — Groomed: the edit screen in detail. Specs: PRD 01 D1-36, D1-38; PRD 02 D2-59 (and D2-4, D2-24, D2-37, D2-50); architecture.md §4; TDR-018; design-system.md DS-44.
- **2026-12-25** — Print status per photo on the edit screen (step 4). Requested by the user. Specs: PRD 02 D2-35, D2-53; design-system.md DS-39.
- **2026-12-16** — Added the "برجاء التأكد من صحة البيانات المدخلة" banner and the confirmation modal (reused from T-010) to the edit screen; saving happens on "تأكيد" (step 5b). Specs: PRD 01 D1-32 – D1-37; design-system.md DS-22, DS-23.

## Grooming log

### 2026-12-29

- Baseline: planned on 2026-12-12, last changed on 2026-12-25 (commit `ec091b3`).
- Stale since baseline: T-010, T-011, T-016, T-025 and T-036 are Done, so the shared form parts, the status of each photo and the history groups exist; the digits, duplicate warning and failed-save rules were added (D2-49, D2-50, D1-38).
- Conflicts found: the task opened the screen from "the lists", the design only from search; D2-4 gives an own number its own 10 minutes, the design locked the whole screen after the entry's; the design had no unsaved-changes question.
- Code checked: exists and fits: the four permissions (also on the `entries` channel), `ValidatesCaption`, `SavesPhotoNumbers`, `RunsInTransactions`, `EntryChangedException`, `EntryRepository::increaseVersion`, `ConfirmEntryDialog`, `CheckBanner`, `DuplicateNumberWarning`, `PhotoNumberChip`, `PrintStatusBadge`, `caption-rules.ts`, `useLiveReload`. Exists but differs: `EntryPolicy` and `PhotoNumberPolicy` have no edit methods; `PhotoNumberRepository` has no update; `PrintStatusService::change` raises the version in its own transaction; `caption-card.tsx` and `photo-count.tsx` belong to the create page; `ActivityGroup` has the two groups with no actions. Missing, built here: routes, controller methods, Form Requests, DTOs, service methods, `EntryUpdated`, the page, translations.
- Impact on current code: `routes/web.php`; both policies; `EntryRepository`, `PhotoNumberRepository` and their contracts (test fakes need the new methods); `EntryService`, `PhotoNumberService`, `PrintStatusService`; `ActivityGroup`; the waiting list page and its tests; the customer form's live events; `lang/{ar,en}`; generated TypeScript types. No migration.
- Decided with the user: see "Decided with the user on 2026-12-29" above.
- Still open: none. The user approved the design change on 2026-12-29.
- Result: Groomed, no open questions. Ready to build once T-012 and T-013 are Done.
