# T-010 — Customer Entry Form (Tablet and Staff PC)

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-005, T-006, T-007, T-009 |
| Related | T-005 (tablet language and sizes), T-014 (editing a saved entry) |
| References | PRD 01 D1-1 – D1-37; PRD 00 D3, D18 – D20; PRD 02 D2-3, D2-14, D2-16, D2-22 – D2-24, D2-26; PRD 03 D3-8, D3-23 – D3-24; schema.md `entries`, `photo_numbers`; design-system.md DS-11, DS-22, DS-23; TDR-006, TDR-011, TDR-013, TDR-018; architecture.md §4 "Customer entry", §5, §6; design-system.md DS-30 (photo number field) |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer entry — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas, added 2026-12-17. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task (each state, dark, English, phone width). **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

Customers dictate or hand-write their caption and staff retype it in Photoshop, which is slow and error-prone (PRD 00 §1). There is no form where the customer (on the tablet) or a staff member (on a PC) enters the caption data once, with the PRD 01 validation rules.

## WHY — why it matters, and why now

Entering the data once is step 1 of the whole product flow (PRD 00 §2); the photo-number, printing and search tasks (T-011 – T-013) all work on the entries this form creates.

It comes now in the build order because T-011, T-025 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Customers (on the tablet, "عميل" account) and staff (on a PC) can enter caption data exactly as PRD 01 describes; there is no caption preview (D1-7, removed), but a text confirmation modal checks the data before it is saved (D1-33, added 2026-12-16), and the entries are saved ready for the photo-number step.

### Scope

In:
- The entry form in two contexts: **tablet** ("عميل", customer-facing) and **staff PC** (staff, owner, super admin).
- "Check your data" banner and the confirmation modal before saving (added 2026-12-16).
- Validation, number of photos, same / different caption, save, cancel, post-save message, tablet language behaviour, optional photo numbers on the staff form, duplicate-today warning, activity log, live broadcast.

Out:
- The "waiting for photo number" list and adding photo numbers after the shoot (T-011).
- Editing a saved entry (10-minute rule, T-014).

### Data changes

None. Writes `entries` and, on the staff form, `photo_numbers` (schema.md).

### Steps

1. **Access** (D1-23, D3-8): the "عميل" account can open **only** this form; staff, owner and super admin open the staff version.
2. **Fields** (D1-2, D1-4, D1-16): mobile (optional), name (required), "معلومة إضافية 1", "معلومة إضافية 2" (optional, placeholder "إضافة معلومة إضافية", no examples). No photo number on the tablet (D1-3).
3. **Validation** — in Form Requests, mirrored in the UI for instant messages:
   - Name: Arabic letters and spaces only; no tashkeel, "ـ", dots, dashes or other marks; no min / max length; no counter (D1-6, D1-11).
   - Extra info: ~~Arabic letters, spaces, English digits, `/`, `\`, `-` (D1-12, D1-15).~~ **Changed (2026-12-17):** Arabic letters, English letters (A–Z, a–z), spaces, English digits, and `/` `\` `-` `:` `.` `،` `,` `(` `)` `_` (D1-12, D1-15). English letters are saved exactly as typed (no case change), e.g. "KG2". The name keeps its Arabic-only rule (D1-11).
   - Mobile (if entered): exactly 11 digits starting 010, 011, 012 or 015 (D1-13).
   - Arabic digits (٠–٩) are **rejected with a message** asking for English digits, never converted silently (D1-10, D1-14).
4. **Number of photos** (D1-25, D1-29): chosen on the form (customer on the tablet, reception on the PC); starts at 1, no maximum.
5. **Same or different caption** (D1-9, D1-26, D1-27, D1-28, PRD 00 D20):
   - Same caption: one set of fields → one `entries` row with `photos_expected` = number of photos.
   - Different caption: one set of fields per photo → one `entries` row per photo (`photos_expected = 1`), all saved in **one transaction**; the mobile typed for photo 1 is pre-filled for the next photos and can be changed per photo.
6. **Staff PC only — photo numbers in the same form** (D1-17, D2-14, D2-22, D2-23, D2-26): for a customer already photographed, staff can add photo number(s): prefix dropdown (joined prefix + number field, design-system.md DS-30) (opens on the default) + number part typed exactly as entered (D2-16). Saved to `photo_numbers` with `prefix`, `number`, `full_number`, `assigned_by`.
7. **Duplicate photo number today** (D2-3): if a photo number entered was already used today (Cairo day), show a warning; saving is still allowed.
7b. **Check banner** (D1-32, D1-37, DS-22) — **added 2026-12-16:** above the form, always shown, an information banner (shadcn/ui Alert, default variant, `Info` icon, bold text) with "برجاء التأكد من صحة البيانات المدخلة" / "Please make sure the data you entered is correct.", from the Laravel lang files in the page's language (TDR-013).
7c. **Confirmation modal** (D1-33 – D1-35, D1-37, DS-23) — **added 2026-12-16:** "حفظ" no longer saves directly; it opens an AlertDialog with a text summary: name, mobile, "معلومة إضافية 1", "معلومة إضافية 2"; empty optional fields are not shown; nothing else (number of photos, photo numbers) is shown. With a different caption per photo, one block per photo (1, 2, …). Buttons: **"تأكيد"** ("Confirm") sends the save request; **"رجوع للتعديل"** ("Back to edit") closes the modal, keeps what was typed and saves nothing. The modal is the same component T-014 reuses on the edit screen.
8. **Save** (D1-20, D1-21, D1-30, D1-31): ~~the form clears immediately~~ **changed 2026-12-16:** on "تأكيد" (D1-21) the form clears immediately; message on the empty form for **5 seconds**: no photo number → ~~"اتفضل للمصور"~~ **"شكرًا لك، اتفضل للمصور"** / "Thank you, please go to the photographer." (changed 2026-12-16, D1-20); with photo number → a simple thank-you (e.g. "شكرًا لك" / "Thank you"). Message texts live in the Laravel lang files (TDR-013).
9. **Cancel** (D1-22): clears everything typed.
10. **Tablet language** (D1-24, T-005): Arabic by default; the customer may switch to English for the session of that form; returns to Arabic after Save or Cancel; not saved to the account. **Added (2026-12-15):** the switch and the reset-to-Arabic call come from T-005's tablet layout; this form calls the reset after Save and after Cancel (TDR-013).
11. Saving goes through Form Request → controller → `EntryService` (contract) → repositories (architecture.md §6); `created_by` = the logged-in user (the "عميل" account for tablet entries); `print_status` = not printed; `version` = 1.
12. **Activity log** (D3-24): entry created (and photo numbers added) through `ActivityLogService`, inside the same transaction.
13. **Live update** (TDR-018): broadcast "entry created" on the entries channel after commit, so the staff lists (T-011, T-012) update live.
14. Tests: Pest for every validation rule, same / different caption saving, mobile pre-fill, photo numbers on the staff form, duplicate-today warning (Cairo day boundaries), "عميل" access limits, activity rows, broadcasts; Vitest for the form components, the banner and the confirmation modal (filled fields only, one block per photo, "رجوع للتعديل" keeps the data and sends nothing); Playwright for the full tablet flow (fill → save → modal → back to edit → save → confirm → message → cleared, cancel, language back to Arabic, banner and modal in English after switching) and the staff flow with photo numbers.

**Added (2026-12-17, T-021):** the route `/entries/create` (name `entries.create`) and its permission check already exist with a placeholder page and a sidebar item (architecture.md §4 "Screen URLs"); this task replaces the placeholder page and keeps the URL and name. "عميل" is kept on the form by T-021's middleware allow-list (`entries.create`, `logout`, `preferences.theme.update`): this task adds the form's save route to that list (TDR-010).

**Added (2026-12-21, T-016):** the action key this task records for a new entry gets its translation in `lang/ar/activity.php` / `lang/en/activity.php` and is put in the «إدخال عميل» / "Entry created" group (PRD 03 D3-51; `App\Enums\ActivityGroup`, built in T-016), so the history screen can filter it.

## Decisions taken while planning

Open question answered with the user on 2026-12-16 and recorded in the specs:

- **English letters in extra info** (decided with the user on 2026-12-17): customers write values like "KG2", so extra info accepts English letters, kept as typed, plus the symbols `:` `.` `،` `,` `(` `)` `_` on top of `/` `\` `-`. The name stays Arabic only. This task was still To do, so the change is made here rather than in a new task. Recorded in PRD 01 D1-5, D1-15, D1-24, D1-37, PRD 00 D5 and architecture.md §5.
- **Post-save message** (open question 1): still two messages. Without a photo number a thank-you is added: "شكرًا لك، اتفضل للمصور"; with a photo number the simple thank-you stays. Recorded in PRD 01 D1-20.

## Open questions (answer before starting)

None. Answered on 2026-12-16 (see above).

## Acceptance criteria

- [ ] "عميل" can open only the entry form; staff / owner / super admin get the staff version — tested.
- [ ] Every validation rule from PRD 01 is enforced on the server and shown instantly in the UI — tested.
- [ ] Extra info accepts English letters and the symbols of D1-15 (e.g. "KG2", "KG.2 (أ)", "10:30") and keeps their case; it still rejects Arabic digits and any other symbol; the name still rejects English letters — tested (Pest and Vitest).
- [ ] Same caption → one entry with `photos_expected` = N; different caption → N entries in one transaction with mobile pre-fill — tested.
- [ ] Staff form can add photo numbers with the prefix dropdown (default selected); duplicate-today warning shown, save still allowed — tested.
- [ ] The check banner is shown above the form in the page's language, bold, information style — tested.
- [ ] "حفظ" opens the confirmation modal with name, mobile and extra info (empty ones hidden, one block per photo); "رجوع للتعديل" keeps the data and saves nothing; "تأكيد" saves — tested.
- [ ] After "تأكيد": form clears immediately and the right message appears; Cancel clears; tablet returns to Arabic — tested (Playwright).
- [ ] Activity log rows and live broadcast for every saved entry — tested.
- [ ] Definition of Done (tasks/README.md) met.

## Change log

- **2026-12-16** — Added the "برجاء التأكد من صحة البيانات المدخلة" information banner above the form (steps 7b) and a confirmation modal before saving with a text summary of name, mobile, extra info 1 and 2, empty fields hidden, one block per photo, buttons "تأكيد" / "رجوع للتعديل" (step 7c). Saving now happens on "تأكيد", not on "حفظ" (step 8, PRD 01 D1-21). Open question 1 added about the post-save message. Specs: PRD 01 D1-21, D1-32 – D1-37; design-system.md DS-22, DS-23.
- **2026-12-16** — Open question 1 answered: without a photo number the message is now "شكرًا لك، اتفضل للمصور"; with a photo number it stays a simple thank-you (step 8). Specs: PRD 01 D1-20.
- **2026-12-17** — Extra info now accepts English letters (kept as typed) and the symbols `:` `.` `،` `,` `(` `)` `_` besides `/` `\` `-` (step 3, new acceptance criterion). The name stays Arabic only. Specs: PRD 01 D1-5, D1-15, D1-24, D1-37; PRD 00 D5; architecture.md §5. Designs updated to match.
