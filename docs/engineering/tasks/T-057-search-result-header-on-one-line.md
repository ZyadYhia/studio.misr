# T-057 — The Header of a Search Result Stays on One Line at 1280 px

| | |
|---|---|
| Status | To do |
| Type | Bug |
| Depends on | T-013, T-014, T-025 |
| Related | T-014 (built «التعديل لصاحب الاستوديو»), T-025 (drew the state), T-052 (another row that missed its line by a few pixels) |
| References | design-system.md DS-15, DS-26, DS-31, DS-39, DS-42; PRD 02 D2-42, D2-53, D2-59 a; TDR-014 |
| Design | [Search](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Search) — screen designs canvas. **Every state:** [T-025 · حالة الطباعة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T025), frame «البحث — عميل ناقصه رقم صورة» — screens by task. **In the workflow:** [أرقام الصور والطباعة](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Photos) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

At 1280 px, the header of a full search result breaks into two lines: «طُبع 2 من 4», «رجوع لـ «لم تُطبع»» and «التعديل لصاحب الاستوديو» drop under the photo numbers, and the card is 40 px taller. The design keeps one line. Found in the browser QA of WF-05 on 2027-01-02 (`main` @ `a3938ef`, finding b2, state DC-14), 3 of 3 times. From 1300 px up it is on one line.

**To reproduce:** an entry of 4 photos entered by someone else more than 10 minutes ago, with 3 numbers, 2 of them printed. Log in as staff at 1280 px in Arabic and find it in «البحث».

**Cause:** the header has 942 px and its content needs 957.7 px. «التعديل لصاحب الاستوديو» (`resources/js/components/entries/edit-entry-button.tsx`) has 8 px of padding on each side (`px-2`), 16 px in all, that the frame doesn't have: 160.2 px built, 144.2 px drawn. Without it the content needs 941.7 px.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26). The difference is small: every control works, and only a result with this much in its header is affected.
- It is one of the findings that keep WF-05 from passing with no finding. T-013 and T-014 are Done, so this is a new task.

## HOW — how we will solve it

### Scope

In:
- The side padding of «التعديل لصاحب الاستوديو», and the smallest space between the two halves of a result's header.

Out:
- The texts' sizes, the buttons and the badges: they follow the design system.
- «تعديل», and the "waiting for photo number" list, which never shows «التعديل لصاحب الاستوديو».

### Data changes

None.

### Steps

1. In `resources/js/components/entries/edit-entry-button.tsx`, take `px-2` off the locked text. Only search shows it (`sayLocked`).
2. That leaves 0.3 px to spare. In `resources/js/pages/search/result-card.tsx`, make the smallest space between the header's two halves 8 px (`gap-x-2 gap-y-3` in place of `gap-3`), so a small difference in text width doesn't break the line again. It isn't seen when there is room, because the halves sit at the two ends.
3. Keep `flex-wrap`: a phone, more photo numbers or a longer date still wrap.
4. **Tests** (TDR-014): Playwright, because Vitest does no layout, in `tests/e2e/search.spec.ts`: at 1280 px in Arabic, the entry above has its photo numbers and its print control on one line; at 390 px the page doesn't scroll sideways.
5. **Look at it in the browser** beside the frame, and at a locked result of one photo: «التعديل لصاحب الاستوديو» ends where the boxes under it end, as drawn.

## Decisions taken while planning

None.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [ ] At 1280 px in Arabic, the header of the result above is on one line, as drawn — tested.
- [ ] «التعديل لصاحب الاستوديو» has no side padding of its own, as drawn.
- [ ] At 390 px the header still wraps and the page doesn't scroll sideways — tested.
- [ ] Definition of Done (tasks/README.md) met.
