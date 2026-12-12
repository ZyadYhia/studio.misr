# T-022 — Studio Logo and Final Brand Red

| | |
|---|---|
| Status | Ready — logo received 2026-12-12; brand colours already set (DS-17); a high-resolution file is still wanted |
| Type | Feature |
| Depends on | T-005, T-006, T-021 |
| Related | — |
| References | design-system.md DS-2, DS-5, DS-15, DS-16, DS-17, §5, §6 "Waiting on"; TDR-004; architecture.md §2 (UI) |

## WHAT — the problem

The app doesn't show the studio's logo, and the primary red is Tailwind's red-600 / red-500, chosen to follow the logo but not checked against it (design-system.md DS-5, DS-16, §6 "Waiting on").

## WHY — why it matters, and why now

design-system.md takes its colours from the logo (DS-16). The task is blocked until the logo file arrives (design-system.md §6).

## HOW — how we will solve it

### Outcome

The studio's logo appears in the app header and on the login screen, in light and dark mode, and the primary red matches the logo exactly.

### Scope

In:
- Logo files in the app, header (T-021) and login screen (T-006).
- Fine-tuning `--primary` / `--ring` to the logo red.
- Reviewing spacing, radius, shadows and motion once the logo is in (DS-15).

Out:
- Any new colour, screen or brand element that isn't in design-system.md.

### Data changes

None.

### Steps

1. **Logo file:** received 2026-12-12, cut out of the business card: `docs/brand/misr-studio-logo.png` (180 × 277 px, transparent background). Swap in the high-resolution file when the studio sends it (design-system.md §6).
2. **Files:** store the logo in the repo's frontend assets, bundled locally (no external link, the app runs offline on the LAN).
3. **Header and login screen** (DS-2): show the logo in the PC header (T-021) and on the login screen (T-006). Alt text translated (TDR-013). Placement uses logical classes so it sits correctly in RTL and LTR (design-system.md §1).
4. **Dark mode** (DS-3): the logo is mainly white and red (DS-16), so check it on the dark background (slate-950); if it disappears, use the dark-mode version from open question 2.
5. **Primary red** (DS-5, DS-17): done in the spec — the `brand` scale, `--primary`, `--ring`, `--brand` and `--brand-orange` are recorded in design-system.md §5. Here only check that T-005's tokens match those values.
6. **DS-15 review:** look at spacing, radius, shadows and motion with the logo in place; record any change in design-system.md, or record "no change".
7. **Favicon:** open question 3.
8. Tests: Vitest for the header and login rendering the logo with alt text; Playwright screenshots of the login screen in light / dark and Arabic / English.

## Decisions taken while planning

None. Every rule in this task comes from the referenced specs.

## Open questions (answer before starting)

1. ~~The logo file itself~~ Received 2026-12-12 (low-res); the high-resolution original is still wanted (design-system.md §6).
2. **Dark-mode version:** does the studio have a version of the logo for dark backgrounds, or should the white parts sit on a light badge?
3. **Favicon:** should the browser tab icon use the logo too?

## Acceptance criteria

- [ ] Logo shows in the header and on the login screen, in light and dark, RTL and LTR.
- [ ] Logo is bundled locally; no external request.
- [x] Primary red matches the logo; final values recorded in design-system.md §5; contrast still readable (spec side done 2026-12-12, DS-17).
- [ ] DS-15 review done and recorded.
- [ ] design-system.md §6 "Waiting on" cleared.
- [ ] Definition of Done (tasks/README.md) met.
