# T-010 — Customer Entry Form (Tablet and Staff PC)

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | T-005, T-006, T-007, T-009 |
| Related | T-005 (tablet language and sizes), T-014 (editing a saved entry) |
| References | PRD 01 D1-1 – D1-31; PRD 00 D3, D18 – D20; PRD 02 D2-3, D2-14, D2-16, D2-22 – D2-24, D2-26; PRD 03 D3-8, D3-23 – D3-24; schema.md `entries`, `photo_numbers`; design-system.md DS-11; TDR-006, TDR-011, TDR-013, TDR-018; architecture.md §4 "Customer entry", §5, §6 |

## WHAT — the problem

Customers dictate or hand-write their caption and staff retype it in Photoshop, which is slow and error-prone (PRD 00 §1). There is no form where the customer (on the tablet) or a staff member (on a PC) enters the caption data once, with the PRD 01 validation rules.

## WHY — why it matters, and why now

Entering the data once is step 1 of the whole product flow (PRD 00 §2); the photo-number, printing and search tasks (T-011 – T-013) all work on the entries this form creates.

It comes now in the build order because T-011, T-025 depend on it (tasks/README.md index).

## HOW — how we will solve it

### Outcome

Customers (on the tablet, "عميل" account) and staff (on a PC) can enter caption data exactly as PRD 01 describes; there is no preview (D1-7, removed), and the entries are saved ready for the photo-number step.

### Scope

In:
- The entry form in two contexts: **tablet** ("عميل", customer-facing) and **staff PC** (staff, owner, super admin).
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
   - Extra info: Arabic letters, spaces, English digits, `/`, `\`, `-` (D1-12, D1-15).
   - Mobile (if entered): exactly 11 digits starting 010, 011, 012 or 015 (D1-13).
   - Arabic digits (٠–٩) are **rejected with a message** asking for English digits, never converted silently (D1-10, D1-14).
4. **Number of photos** (D1-25, D1-29): chosen on the form (customer on the tablet, reception on the PC); starts at 1, no maximum.
5. **Same or different caption** (D1-9, D1-26, D1-27, D1-28, PRD 00 D20):
   - Same caption: one set of fields → one `entries` row with `photos_expected` = number of photos.
   - Different caption: one set of fields per photo → one `entries` row per photo (`photos_expected = 1`), all saved in **one transaction**; the mobile typed for photo 1 is pre-filled for the next photos and can be changed per photo.
6. **Staff PC only — photo numbers in the same form** (D1-17, D2-14, D2-22, D2-23, D2-26): for a customer already photographed, staff can add photo number(s): prefix dropdown (opens on the default) + number part typed exactly as entered (D2-16). Saved to `photo_numbers` with `prefix`, `number`, `full_number`, `assigned_by`.
7. **Duplicate photo number today** (D2-3): if a photo number entered was already used today (Cairo day), show a warning; saving is still allowed.
8. **Save** (D1-20, D1-21, D1-30, D1-31): the form clears immediately; message on the empty form for **5 seconds**: no photo number → "اتفضل للمصور"; with photo number → a simple thank-you (e.g. "شكرًا لك" / "Thank you"). Message texts live in the Laravel lang files (TDR-013).
9. **Cancel** (D1-22): clears everything typed.
10. **Tablet language** (D1-24, T-005): Arabic by default; the customer may switch to English for the session of that form; returns to Arabic after Save or Cancel; not saved to the account. **Added (2026-12-15):** the switch and the reset-to-Arabic call come from T-005's tablet layout; this form calls the reset after Save and after Cancel (TDR-013).
11. Saving goes through Form Request → controller → `EntryService` (contract) → repositories (architecture.md §6); `created_by` = the logged-in user (the "عميل" account for tablet entries); `print_status` = not printed; `version` = 1.
12. **Activity log** (D3-24): entry created (and photo numbers added) through `ActivityLogService`, inside the same transaction.
13. **Live update** (TDR-018): broadcast "entry created" on the entries channel after commit, so the staff lists (T-011, T-012) update live.
14. Tests: Pest for every validation rule, same / different caption saving, mobile pre-fill, photo numbers on the staff form, duplicate-today warning (Cairo day boundaries), "عميل" access limits, activity rows, broadcasts; Vitest for the form components; Playwright for the full tablet flow (fill → save → message → cleared, cancel, language back to Arabic) and the staff flow with photo numbers.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] "عميل" can open only the entry form; staff / owner / super admin get the staff version — tested.
- [ ] Every validation rule from PRD 01 is enforced on the server and shown instantly in the UI — tested.
- [ ] Same caption → one entry with `photos_expected` = N; different caption → N entries in one transaction with mobile pre-fill — tested.
- [ ] Staff form can add photo numbers with the prefix dropdown (default selected); duplicate-today warning shown, save still allowed — tested.
- [ ] After save: form clears immediately and the right message appears; Cancel clears; tablet returns to Arabic — tested (Playwright).
- [ ] Activity log rows and live broadcast for every saved entry — tested.
- [ ] Definition of Done (tasks/README.md) met.
