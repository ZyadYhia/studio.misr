# T-030 — Login Screen Matches Its Design

| | |
|---|---|
| Status | To do |
| Type | Feature |
| Depends on | — (T-006 is Done) |
| Related | T-006 (built the login screen), T-022 (puts the logo on it) |
| References | design-system.md DS-13, DS-26, DS-28, §5; PRD 03 D3-16, D3-20, D3-27; TDR-004, TDR-009, TDR-013, TDR-014; architecture.md §6 |
| Design | [Login](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Login) — screen designs canvas, added 2026-12-17. **Every state:** [T-006 · T-030 · تسجيل الدخول](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T006) — screens by task (each state, dark, English, phone width). **In the workflow:** [الدخول والإطار العام وصفحات النظام](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-System) — screens by workflow. The design comes first (design-system.md DS-26, DS-31). |

## WHAT — the problem

The login screen built in T-006 doesn't match its design (design-system.md DS-26, DS-28):

- It uses the starter kit's plain layout on the page background (`resources/js/layouts/auth/auth-simple-layout.tsx`); the design puts the form in a card centred on the `--muted` background with a 4 px `--brand` bar across the card's top (DS-28).
- Wrong login details and the 3-minute lock (PRD 03 D3-27) show as red text under the field (`InputError` in `resources/js/pages/auth/login.tsx`); the design shows them as an Alert above the form — destructive style for wrong details, the locked-account status colours (DS-13) for the lock (DS-28).

## WHY — why it matters, and why now

The screen designs come first: a built screen that doesn't match its design gets a new task (design-system.md DS-26, decided with the user on 2026-12-17). The login screen is the first screen every user sees on the PCs and the tablet, and the design was made after T-006 was built, so this task brings it in line. The logo itself is not part of this task: T-022 already plans it on the login screen.

## HOW — how we will solve it

### Scope

In:
- The login layout: card, `--brand` top bar, `--muted` page background, spacing and widths from the design (DS-28).
- Login errors as Alerts above the form (DS-28).
- Keeping everything T-006 built: name list / typed username toggle (D3-16, D3-20), PIN / password field with its show button, full-width «دخول» button, translations (TDR-013).

Out:
- The logo on the login screen and the favicon (T-022).
- Any change to how login works (T-006, TDR-009).

### Data changes

None.

### Steps

1. **Layout** (DS-28): restyle the auth layout used by the login page into a card (max width 420 px) centred on `bg-muted`, with a 4 px `bg-brand` bar at the card's top; logical classes only (design-system.md §1). Leave a place above the title where T-022 puts the logo.
2. **Tell the two errors apart:** today both arrive as the `username` error, so the page can't pick the Alert style. Send the lock message (`auth.locked`, `app/Providers/FortifyServiceProvider.php`) under its own error key `locked`; wrong details (`auth.failed`) stay on `username`. Update the T-006 Pest test that checks the lock message to the new key.
3. **Errors as Alerts** (DS-28, DS-13): the login page shows these errors above the form instead of under the username field:
   - wrong details (`auth.failed`) → shadcn/ui Alert, destructive style, lucide `TriangleAlert`;
   - account locked (`locked`, PRD 03 D3-27) → Alert in `bg-status-locked-account text-status-locked-account-foreground`, lucide `Lock`.
   Field-level validation messages (e.g. an empty field) stay under their field.
4. Keep the T-006 behaviour and `data-test` hooks unchanged, so its tests keep passing.
5. Tests (TDR-014): Pest — the lock message comes back under `locked`; Vitest — the page renders the card, the wrong-details Alert and the locked Alert from the matching error, in Arabic (RTL) and English (LTR); Playwright — a wrong PIN shows the destructive Alert above the form, 5 wrong attempts show the locked Alert; screenshots in light / dark.

## Decisions taken while planning

- Login errors are an Alert above the form (destructive for wrong details, locked-account colours for the lock) — decided with the user on 2026-12-17; recorded in design-system.md DS-28.
- The logo stays in T-022; this task covers layout and styling only — decided with the user on 2026-12-17.
- One task for the login screen, a separate one for the app shell and 403 page (T-031) — decided with the user on 2026-12-17.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] The login screen matches the Login artboard: card on the muted background, brand bar, widths and spacing — checked in light / dark, RTL / LTR.
- [ ] Wrong details show a destructive Alert above the form; the 3-minute lock shows the locked-account Alert — tested.
- [ ] T-006's login behaviour is unchanged; its tests pass (the lock test now reads the `locked` key).
- [ ] Definition of Done (tasks/README.md) met.
