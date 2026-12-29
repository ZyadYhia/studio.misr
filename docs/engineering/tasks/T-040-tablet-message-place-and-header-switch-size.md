# T-040 — Tablet: Place of the Thank-You Message and Size of the Header Switches

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-032, T-039 |
| Related | T-010 (built the message), T-032 (built the header switches), T-039 (last change to the canvases' shared stylesheet) |
| References | PRD 01 D1-20, D1-24, D1-31; design-system.md DS-9, DS-11, DS-26, DS-29, DS-31, DS-37; TDR-013, TDR-014; architecture.md §6 |
| Design | [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and the app changes to match them, except the chosen option in dark: there the canvases change to the built look, chosen by the user on 2026-12-29 (DS-29). |

## WHAT — the problem

The customer's tablet screen differs from its design in three places, found in the browser QA of WF-01 on 2026-12-29 (`docs-groom-t014` @ `49cab8f`, the same code as `main` @ `45bcf18`):

| # | What | Built | Designed |
|---|---|---|---|
| 1 | The message after an English customer saves (finding B1, Major) | At the left end of the green bar, 231 px from its check icon on a 1024 px screen | Right next to the icon |
| 2 | The language and theme switches in the header (finding b2, Minor) | 14 px text; a theme option is 44 px wide | 16 px text; a theme option is 52 px wide |
| 3 | The chosen option of those switches in dark | `--background`, darker than the track (DS-29) | `#334155`, lighter than the track |

**To reproduce 1:** on the tablet («عميل»), switch to English, type a name, press "Save", then "Confirm". Seen 2 of 2 times.

**Causes:**
- 1: the form is Arabic (RTL) again when the message shows (PRD 01 D1-24). The message has `dir="auto"` and fills the rest of the row, so its English text starts at the left end of that row (`resources/js/pages/entries/create.tsx:363`).
- 2: `SegmentedItem` (`resources/js/components/segmented-control.tsx`) has one size. Only the caption choice («نفس الكلام» / «كلام مختلف») sets the tablet's size, by itself (`resources/js/pages/entries/photo-count.tsx:96`).
- 3: the canvases' shared stylesheet has its own colour for dark (`.t.dark .seg button.on`).

## WHY — why it matters, and why now

- An English-speaking customer sees the message apart from its icon, and WF-01 fails its QA because of it.
- T-010 and T-032 are Done; the differences were there since they were built, and the first two QA runs missed them. That is why this is a new task.
- As long as the canvases draw the dark option differently from DS-29, every later design check meets the same conflict.

The user asked on 2026-12-29 to plan both findings in one task, after the QA.

## HOW — how we will solve it

### Scope

In:
- The place of the post-save message's text next to its icon.
- The size of the switches' options on the tablet.
- The chosen option in dark, in the three design canvases.

Out:
- The message's text, colours, language and its 5 seconds (PRD 01 D1-20, D1-31).
- The other alerts of the form (DS-22, DS-37 (2), (3)): they are always in the screen's language.
- The switches on PC screens: they keep their size.
- The app's colours in dark: they stay as built.

### Data changes

None.

### Steps

1. **Message** (DS-37): in `resources/js/pages/entries/create.tsx`, the text of the `saved-message` Alert is in a `<bdi>` inside its `AlertTitle`, in place of `dir="auto"` on the title. The title keeps the screen's direction, so every line starts next to the icon, and the full stop stays at the end of the English text. The shared `Alert` doesn't change.
2. **Switches** (DS-29): `SegmentedItem` gets the tablet's size itself (`[.size-tablet_&]:px-4 [.size-tablet_&]:text-base`), and `photo-count.tsx` no longer sets it. The header then gets it with no class of its own.
3. **Canvases** (DS-26, DS-31): in the shared stylesheet of the three canvases, remove `.t.dark .seg button.on{background:#334155}`, so the chosen option takes `--bg` in dark as it does in light. Read the canvases as they are on that day first, and change nothing else in them.
4. **Tests** (TDR-014):
   - Playwright (`tests/e2e/entries.spec.ts`), because Vitest does no layout: after an English customer saves, every line of the text starts within 16 px of the icon, on the tablet and at phone width (390 px), where it takes two lines; the same for an Arabic customer on the tablet.
   - Playwright: on the tablet, the header's options have 16 px text and a theme option is 52 px wide; in the PC user menu the text stays 14 px. The header doesn't overflow at phone width (390 px).
   - The existing Vitest and Playwright tests keep passing.
5. **Look at it in the browser** beside the T-010 board: after saving (Arabic and English customer), dark, English and phone width; the «عميل» header on the T-032 board; and the dark boards in the canvases after step 3.

## Decisions taken while planning

Decided with the user on 2026-12-29:

- Both findings go in one task.
- The chosen option in dark stays as built, darker than the track — recorded in design-system.md DS-29.
- The three canvases are corrected to that look in this task.

The place of the message and the switches' size follow the existing design; they are now written in design-system.md DS-37 and DS-29.

**Decided after the review (2026-12-29):** at phone width the English message takes two lines, and with `dir="auto"` on the title they started 44 and 98 px from the icon. The user asked to fix it in this task, so every line starts next to the icon (DS-37).

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] After an English customer saves on the tablet, the message starts right next to its check icon, as in the design; the Arabic message too — tested (Playwright): `entries.spec.ts` "the message sits right next to its icon after a customer saves", in both languages, and in English at phone width; the English ones failed before the fix (231 px on the tablet; 44 and 98 px for the two lines at phone width).
- [x] The message still shows in the customer's language for 5 seconds while the form is Arabic again (PRD 01 D1-20, D1-24, D1-31) — the existing tests pass (Vitest `create.test.tsx`, Playwright `entries.spec.ts`).
- [x] On the tablet the header switches have 16 px text and a theme option is 52 px wide; the caption choice looks as before; PC screens keep 14 px — tested (Playwright): "the language and theme switches have the tablet size in its header", which failed before the fix, and "the switches in the PC user menu keep the PC size"; the caption choice was checked in the browser.
- [x] The tablet header doesn't overflow at phone width — tested (Playwright, the same header test at 390 px).
- [x] The three canvases draw the chosen option in dark with the background colour, as the app does (DS-29) — all three were opened after publishing, and the dark frame of the T-010 board was rendered full size from the published files and compared with the app.
- [x] Definition of Done (tasks/README.md) met — `composer check`, `npm run build` and `npm run test:e2e` pass; the ten tablet states of the T-010 board were compared with the app.
