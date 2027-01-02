# Studio Captions

> Working name. Rename freely.

An on-premise web app for a single photo studio. It collects the Arabic caption text customers want printed in the white strip under their 4x6 photos (name, birth year, school year, etc.), and lets studio staff find that text by the camera's photo number and copy it into Photoshop.

## The problem

Customers dictate or hand-write the text they want under their photo. Staff then have to read it back, retype it in Arabic in Photoshop, and match it to the right shot. That is slow and error-prone (misspelled names, wrong photo, lost notes).

## The flow

1. The customer fills a short form on the in-studio tablet (logged in as the "عميل" account), or a staff member fills it for them on a PC: optional mobile, name, two optional extra-info lines, and how many photos (same caption for all, or a different caption per photo).
2. The photographer takes the photo. The camera shows a photo number.
3. A staff member opens the "waiting for photo number" list, finds the customer's entry (by name, entry time, or last 4 digits of the mobile), picks the prefix and types the number part of each photo number.
4. Once all its photo numbers are added, the entry moves to the "ready for printing" list.
5. While editing, the staff member searches by photo number and copies each field into Photoshop.
6. After printing, the staff member marks the entry as printed; when it has several photos, they tick the ones that were printed.

## Studio set-up

- **Host:** the studio owner's PC (the "master" PC). There is no dedicated server. Anyone in the studio may use this PC (TDR-007).
- **Windows signs in automatically** after a restart, so the app comes back up on its own (TDR-007).
- **Internal network only:** the app is visible to the other studio PC and the tablet over the studio LAN, never on the internet. The Windows network profile is Private, and the firewall allows HTTPS and the Reverb port from the local network only (TDR-008).
- **Devices:** master PC (host), a staff PC, and the customer tablet ("عميل" account, customer form only).

## Stack (summary — details and reasons in `docs/tdr/`)

Every technology is used at its latest compatible version; Laravel leads (TDR-001).

- **Backend:** Laravel, PHP (latest version Laravel supports).
- **Frontend:** React + Inertia, TypeScript only, Vite, Tailwind CSS + shadcn/ui, i18next (translations come from Laravel's PHP lang files at build time). Started from Laravel's React starter kit, single monorepo.
- **Database:** SQLite.
- **Auth & permissions:** Laravel Fortify (login/logout only, 4-digit PIN), spatie/laravel-permission, spatie/laravel-activitylog.
- **Development:** Laravel Herd on Zyad's PC.
- **Studio host:** Windows + WSL2 + Docker Desktop + Laravel Sail, HTTPS on the studio LAN (mkcert + Nginx container) at an internal name like `studio.lan`.
- **Real-time:** Laravel Reverb + Echo for live updates between devices.
- **Backups:** daily to the studio owner's Google Drive (spatie/laravel-backup), last 30 days kept.
- **Updates:** `git pull` from a private GitHub repo, with an automatic backup first and a maintenance message.
- **Quality:** Pest, Vitest + React Testing Library, Playwright E2E, Pint, Larastan (max), Oxlint + Oxfmt, strict TypeScript, Husky pre-commit hook; all of them run in CI (GitHub Actions) on every pull request and must pass before merging, and every PR uses a description template (TDR-019).

The app works on the studio network without internet; internet is only used for backups and updates.

## Look and feel

- Colours follow the studio logo: **mostly white, with red as the primary colour** (a `brand` red scale measured from the logo: logo red `#ED312D`, buttons `brand-600` `#DE1B1E`; logo orange `#F04E28` as a decorative accent only), slate neutrals, and fixed status colours (printed green, not printed slate, waiting for photo number violet, duplicate warning amber, locked account orange, failed backup red). See [design-system.md](docs/engineering/design-system.md) DS-5, DS-16, DS-17 and §5. The logo itself is in `docs/brand/`.
- Red is both the brand and the danger colour: primary actions use solid red buttons; destructive actions use the destructive style with a warning icon and a confirmation step.
- Fonts: Noto Sans Arabic + Noto Sans. Screens are Arabic (RTL) by default; each user can switch to English.
- **Waiting on:** ~~a high-resolution logo file (the current one was cut out of the business card and is small).~~ **Changed (2026-12-24, T-022 grooming):** nothing blocks the work; the current logo file is used, and a high-resolution file replaces it when the studio sends it (design-system.md §6).

## Changes from the meeting with the studio owner (2026-12-11)

| Change | Where it is recorded |
|---|---|
| Host is the owner's master PC; no dedicated server; anyone in the studio may use it | TDR-007, architecture.md |
| Windows signs in automatically after a restart | TDR-007 |
| App visible on the internal studio LAN only, never on the internet | TDR-008 |
| Caption preview removed completely (the customer fills the form and saves) | PRD 01 D1-7, D1-18, D1-19; TDR-014; design-system DS-4; T-005, T-010 |
| No specific caption font; the current font is confirmed | design-system.md |
| Logo colours (red and white, more white) → app primary colour switched from blue to red | design-system DS-5, DS-16, §5; T-005 |

## Requirement changes (2026-12-16)

| Change | Where it is recorded |
|---|---|
| "برجاء التأكد من صحة البيانات المدخلة" information banner (bold) above every customer-data form: tablet, staff PC, edit screen | PRD 01 D1-32, D1-36, D1-37; design-system DS-22; T-010, T-014 |
| "حفظ" opens a confirmation modal with a text summary (name, mobile, extra info 1 and 2; empty fields hidden; one block per photo) and the buttons "تأكيد" / "رجوع للتعديل"; saving happens on "تأكيد". Not a caption preview (that stays removed) | PRD 01 D1-21, D1-33 – D1-36; design-system DS-23; T-010, T-014 |
| Sort dropdown "الأحدث أولاً" / "الأقدم أولاً" by entry time on the waiting list, ready-for-printing list (default oldest first), search, report customer names and activity history (by action time); default newest first | PRD 02 D2-12, D2-18, D2-20, D2-45; PRD 00 D16; PRD 03 D3-36; design-system DS-24; T-011, T-012, T-013, T-015, T-016 |
| Search date filter: single day or range, quick picks today / yesterday / last 24 hours (= today + yesterday) / last 7 days | PRD 02 D2-28, D2-46, D2-47; T-013 |
| After saving without a photo number the message is now "شكرًا لك، اتفضل للمصور" (with a photo number: thank-you, unchanged) | PRD 01 D1-20; T-010 |
| "آخر 7 أيام" = today + the 7 days before; "عرض الأقدم" disappears while a date is chosen; the sort choice returns to the default when a screen is opened again | PRD 02 D2-27, D2-45 – D2-47; T-013 |

## Requirement changes (2026-12-25)

| Change | Where it is recorded |
|---|---|
| "Ready for printing" list: one button marks the whole day printed («تمت طباعة الكل»), another sets the rows still shown back to not printed («رجوع الكل لـ «لم تُطبع»»), both after a confirmation; a row marked printed stays until the page refreshes or the day changes | PRD 02 D2-51, D2-52; architecture.md §4, §5; design-system DS-38; TDR-018; T-012, T-025 |
| Every photo has its own print status: an entry with several photos opens a dialog to tick the photos printed (all ticked at first), stays "not printed" with «طُبع 1 من 3» until all are printed, and each photo counts on its own in the owner's report. Marking the whole list marks every photo with no dialog | PRD 02 D2-53 (and D2-9, D2-11, D2-32 – D2-35, D2-42, D2-51, D2-52); PRD 00 D11, D16; schema.md `photo_numbers`, `print_events`; design-system DS-39; T-012, T-013, T-014, T-015, T-025, T-036 (database), T-037 (live history) |
| "آخر 7 أيام" in the printing report = today + the 7 days before, as in search; the link to an entry's history is called «السجل» | PRD 00 D16; PRD 03 D3-36; T-013, T-014, T-015 |
| Waiting list: extra info 2 under the name when extra info 1 is empty, the year on days of an earlier year, its own message when nobody is waiting, and what the add dialog does with nothing typed, with two people adding at once and with a failed save | PRD 02 D2-54; design-system DS-40; TDR-018; T-011 |

## Requirement changes (2026-12-28)

| Change | Where it is recorded |
|---|---|
| "Ready for printing" list in detail: the day under the time of a customer entered on another day, no future days, what happens at midnight, a printed row someone else changed, and a whole-list change that fails or skips everyone | PRD 02 D2-55, D2-56; architecture.md §4; design-system DS-38; TDR-018; T-012 |

## Requirement changes (2026-12-29)

| Change | Where it is recorded |
|---|---|
| Search in detail: a "waiting for photo number" filter, numbers typed with their prefix or as a file name, names found whatever their hamzas (also in the waiting list), 50 results at a time, wrong dates, midnight, no mobile without its permission, and a failed copy | PRD 02 D2-57; PRD 03 D3-54; TDR-006; TDR-018; design-system DS-42; T-013 |
| Printing report in detail: names shown when it opens, one row per printing, 50 names at a time, everyone who printed in the period, dates as in search, a period with no printings, and midnight | PRD 00 D16; PRD 02 D2-58; TDR-018; design-system DS-43; T-015 |
| The edit screen in detail: opened from search and the waiting list, a staff member's own number after the entry's 10 minutes, one save for everything, someone else's change shown at once, numbers added or emptied there, removed prefixes, unsaved changes, and permissions | PRD 01 D1-36, D1-38; PRD 02 D2-59 (and D2-4, D2-24, D2-37, D2-50); architecture.md §4; TDR-018; design-system DS-44; T-014 |

## Requirement changes (2027-01-02)

| Change | Where it is recorded |
|---|---|
| Searching by a name or a mobile finds entries of all days at once, without «عرض الأقدم»; only a chosen date narrows it | PRD 02 D2-21, D2-27; design-system DS-42; T-055 |
| Coming back to search keeps the same search; Arabic digits find nothing; a day after today in the address is left out with a line | PRD 02 D2-45, D2-57, D2-59 |

## Documentation

**Product (business rules only)** — `docs/prd/`

| File | Covers |
|---|---|
| [00-overview.md](docs/prd/00-overview.md) | Problem, product, overall decisions, roadmap |
| [01-customer-entry.md](docs/prd/01-customer-entry.md) | Customer data entry (tablet / staff PC), validation |
| [02-staff-workflow.md](docs/prd/02-staff-workflow.md) | Photo numbers and prefixes, waiting / ready lists, search, copy, print status, owner edits |
| [03-roles-and-permissions.md](docs/prd/03-roles-and-permissions.md) | Super admin, studio owner, staff, "عميل" tablet account, login rules, permission table |

**Technical decisions** — [`docs/tdr/`](docs/tdr/README.md): 19 TDRs with an index.

**Engineering** — `docs/engineering/`

| File | Covers |
|---|---|
| [architecture.md](docs/engineering/architecture.md) | System context, stack, request flow, modules, cross-cutting rules, environments |
| [schema.md](docs/engineering/schema.md) | Database tables, columns, ERD, relationship table |
| [design-system.md](docs/engineering/design-system.md) | UI tools, fonts, logo colours (red primary on white), tokens, status colours, sizes |
| [restore.md](docs/engineering/restore.md) | Restoring the database from a daily backup (TDR-016) |
| [tasks/](docs/engineering/tasks/README.md) | Build tasks T-001, T-002, … with an index and the Definition of Done |
| [workflow-tests/](docs/engineering/workflow-tests/README.md) | The workflows WF-01, WF-02, … by category: steps, test cases, acceptance criteria and the tasks each one depends on (tested with the `qa-workflow` skill) |

**Actions to be taken** — `docs/action-to-be-taken/`: things the user still has to do or check by hand (manual tests are tracked in [T-029](docs/engineering/tasks/T-029-manual-testing-by-the-user.md)), and tasks to groom.

| File | Covers |
|---|---|
| [T-018-testing-plan.md](docs/action-to-be-taken/T-018-testing-plan.md) | Manual tests for the daily backups: restore in development, command, schedule, local copies, real Google Drive upload (T-019) |
| [T-021-tasks-to-groom.md](docs/action-to-be-taken/T-021-tasks-to-groom.md) | Tasks whose plan no longer matches the shell T-021 built (T-010, T-022, T-024, T-026), to groom before they are built |

**For the studio owner** — `docs/owner-presentation/`

| File | Covers |
|---|---|
| قرارات نظام بيانات الصور.pptx | Arabic deck (20 slides) of all final business decisions, in the logo colours, with diagrams |
| قرارات نظام بيانات الصور.pdf | The same deck as a PDF |

## Still to be decided on site

- Windows version / edition of the host (TDR-007).
- Whether the studio router supports a local DNS name, and the exact name (TDR-008).

## Local development

Setup, day-to-day commands, the pre-commit hook and CI are in the root [`README.md`](../README.md).
