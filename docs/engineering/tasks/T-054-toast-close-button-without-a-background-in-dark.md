# T-054 — The Toast's Close Button Has No Background in Dark

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-011 |
| Related | T-011 (built the toast and its close button), T-025 (warning and error toasts), T-053 (the width of a toast, in the same component) |
| References | design-system.md DS-15, DS-26, DS-31, DS-40; TDR-004; TDR-014; architecture.md §6 |
| Design | [Ready for printing](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Ready) and [Waiting](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Waiting), the toast's close button (`btn-ghost`), with the dark theme on — screen designs canvas. **Every state:** [T-012 · جاهز للطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T012) — screens by task. **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

In dark, the close button of every toast sits on a black square. The design and DS-40 give it a ghost button, which has no background of its own. Found in the browser retest of WF-04 on 2027-01-02 (`e0ffef3`, finding b1), 3 of 3 times. In light it is right.

| In dark | Built | Designed |
|---|---|---|
| Background | `rgb(0, 0, 0)` | none, the toast shows through |
| Background under the mouse | the library's `hsl(0, 0%, 12%)` | the theme's accent, slate-800 |
| Icon | the library's `--gray1` | the toast's text colour, slate-50 |

**To reproduce:** dark theme, then anything that shows a message, such as «نسخ» in search.

**Cause:** Sonner colours the close button in dark (`[data-sonner-toaster][data-sonner-theme='dark'] [data-sonner-toast] [data-close-button]`) also when a toast is `unstyled`, as the app's are. It takes the colours from its variables `--normal-bg`, `--normal-bg-hover` and `--normal-text`, which `resources/js/components/ui/sonner.tsx` doesn't set. The library has no such rule in light.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26), and the toast shows when staff add photo numbers, change a print status or copy a field.
- It is the one finding that keeps WF-04 from passing with no finding.
- The user decided on 2027-01-02 to plan and fix it. T-011 is Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The colours of the toast's close button in dark, at rest and under the mouse, on every toast.

Out:
- The toast in light, and its place, width, texts, icons and time (DS-40, T-053).

### Data changes

None.

### Steps

1. In `resources/js/components/ui/sonner.tsx`, set the library's three variables in the `style` that already sets `--width`: `--normal-bg` to `transparent`, `--normal-bg-hover` to `var(--accent)` and `--normal-text` to `var(--card-foreground)`. It is the shared component, so no screen sets anything for itself.
2. **Tests** (TDR-014): Playwright, because the colours come from the library's stylesheet, in `tests/e2e/ready.spec.ts`: in light and in dark, the close button has no background at rest, the accent under the mouse, and the toast's text colour.
3. **Look at it in the browser** in dark beside the design: a success, a warning and an error toast, and at 390 px; and in light, which must not change.

## Decisions taken while planning

None. DS-40 already says a ghost close button.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] In dark, the close button has no background of its own — tested.
- [x] Under the mouse it has the theme's accent, and its icon has the toast's text colour — tested.
- [x] The close button in light is unchanged — tested.
- [x] Definition of Done (tasks/README.md) met.
