# T-046 — Menu Button Icon, "Theme" Name, and Empty Prefix Match the Designs

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-005, T-032, T-045 |
| Related | T-010 (photo number field), T-044 (border of an unchosen prefix) |
| References | design-system.md DS-12, DS-15, DS-21, DS-26, DS-29, DS-30, DS-31; PRD 01 D1-27; PRD 02 D2-39; TDR-004; TDR-013; TDR-014; architecture.md §6 |
| Design | [Main](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer form — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

Three small looks differ from the designs. They are the findings of the browser QA of WF-01 (run 7) and WF-02 (run 3) on 2026-12-31 (`main` @ `2d82e8a`):

| # | What | Built | Designed |
|---|---|---|---|
| 1 | The button in the PC header that hides the side menu | A panel with an arrow in it, and another one when the menu is collapsed | A plain panel with a line, no arrow, the same in both states |
| 2 | The English name of the light/dark switch: seen in the user menu, for screen readers only on the tablet | "Appearance" | "Theme" |
| 3 | «البادئة» in the prefix list of a photo number while no prefix is chosen | `--muted-foreground` | The text colour |

**To reproduce:** 1: log in as staff on the PC. 2: switch to English and open the user menu. 3: with no default prefix (PRD 02 D2-39), open `/entries/create` as staff.

**Causes:** 1: `components/ui/sidebar.tsx` uses `PanelLeftClose` and `PanelLeftOpen`. 2: `lang/en/preferences.php`. 3: the shared Select's placeholder colour, in `components/photo-number-field.tsx`.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26), and no document asks for the built look. No data or rule is affected.
- They are the only findings left on WF-01 and WF-02. The user asked on 2026-12-31 to fix all three.
- T-045 compared texts, fields, colours and sizes. It paired the icons by place, without comparing their drawing, and didn't compare screen-reader names. Both were compared for every state of the T-010 board before writing this task, and nothing else was found.

## HOW — how we will solve it

### Scope

In: the three differences above.

Out:
- The menu icon at phone width (`Menu`): it is as drawn.
- The placeholder colour of every other Select and field: as it is.
- The font of «البادئة»: the normal font, like the number's placeholder (DS-30). The monospace font breaks Arabic letters.
- The name «الصورة 1» of the card when all photos have the same text: it belongs to a different text per photo (PRD 01 D1-27).

### Data changes

None.

### Steps

1. **Menu button** (DS-29): lucide `PanelRight`, mirrored in Arabic, in `components/ui/sidebar.tsx`, in both states of the menu. The line is on the side away from the menu, as the Main artboard draws it.
2. **Name of the switch** (DS-21): "Theme" in `lang/en/preferences.php`. Arabic stays «المظهر».
3. **Empty prefix** (DS-30): the text colour on the prefix list in `components/photo-number-field.tsx`.
4. **Tests** (TDR-014): Playwright for the icon in Arabic and collapsed, the empty prefix's colour, and "Theme" in the English user menu; the Vitest tests that name the switch.
5. **Measure again** the T-010 board's states, icons' drawing and screen-reader names included.

## Decisions taken while planning

- All three are fixed as drawn — decided with the user on 2026-12-31; recorded in design-system.md DS-21, DS-29 and DS-30.

- **While building (2026-12-31):** no full local Playwright run was green: the local servers restart every five minutes, and different tests on other screens failed each time. Each of them passed in another run on the same code. The CI run of the pull request decides.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] The menu button has the drawn icon, with the menu open and collapsed — tested.
- [x] The switch is called "Theme" in English — tested.
- [x] «البادئة» has the text colour while no prefix is chosen, and other placeholders don't change — tested.
- [x] Measured again, the T-010 board's states differ from their designs only where a document says so.
- [x] Definition of Done (tasks/README.md) met.
