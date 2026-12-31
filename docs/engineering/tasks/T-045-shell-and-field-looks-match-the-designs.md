# T-045 — Error Ring, Select Arrow, and App Shell Details Match the Designs

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-010, T-032, T-044 |
| Related | T-022 (logo and name in the sidebar), T-032 (app shell), T-034 (shared Select and fields), T-044 (border of an unchosen prefix) |
| References | design-system.md DS-15, DS-26, DS-29, DS-30, DS-31, DS-47; TDR-004; TDR-014; architecture.md §6 |
| Design | [Main](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Main) · [Customer form — tablet](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-Tablet) · [Customer form — staff PC](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EntryForm) — screen designs canvas. **Every state:** [T-010 · إدخال بيانات العميل](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T010) — screens by task. **In the workflow:** [إدخال بيانات العميل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Entry) — screens by workflow. The designs exist and don't change; the app changes to match them (design-system.md DS-26, DS-31). |

## WHAT — the problem

Shared parts of the screens differ from their designs in six small places. 1 – 3 are findings b1 – b3 of the browser QA of WF-02 on 2026-12-31 (`main` @ `6423498`). 4 – 6 were found the same day, while planning, by measuring every text, icon, field and box of the T-010 board's states in the design and in the app:

| # | What | Built | Designed |
|---|---|---|---|
| 1 | A text field with an error | Red border only | Red border and a 3 px light red ring around it (12% of the red) |
| 2 | The arrow of a Select | `--muted-foreground` at 50% opacity | `--muted-foreground`, full |
| 3 | The account button in the sidebar's footer | Round avatar with a semi-bold letter, medium (500) name, dark arrows | 8 px corners with a bold letter, bold (700) name, `--muted-foreground` arrows |
| 4 | The current page's name in the header (breadcrumb) | Normal (400) | Medium (500) |
| 5 | «Misr Studio» in the sidebar's header | Semi-bold (600) | Bold (700) |
| 6 | The photo's number beside «الصورة 1» when each photo has its own text | 10 px corners | 8 px corners, the same square as the avatar |

**To reproduce:** 1: on the tablet, type `Youssef` as the name and leave the field. 2 – 5: log in as staff on the PC and open `/entries/create`. 6: on the tablet, choose three photos and «كلام مختلف لكل صورة».

**Causes:** 1: `components/ui/input.tsx` sets the ring's colour for an error but not its width. 2: `opacity-50` in `components/ui/select.tsx`. 3: `components/user-info.tsx` and `components/nav-user.tsx`. 4: `font-normal` in `components/ui/breadcrumb.tsx`. 5: `components/app-logo.tsx`. 6: `rounded-lg` in `pages/entries/caption-card.tsx`.

## WHY — why it matters, and why now

- Built screens follow their designs (DS-26), and no document asks for the built look. No data or rule is affected.
- 1 – 3 are what keeps WF-01 and WF-02 from passing with no finding. The user asked on 2026-12-31 for one task that leaves none, so the measuring was done before planning and 4 – 6 are here too.
- T-044 set which part of the photo number field is red; it didn't look at the ring.

## HOW — how we will solve it

### Scope

In: the six differences above, in the shared components, so every screen that uses them gets the drawn look.

Out:
- Differences the documents already decide: the shadcn/ui and Tailwind shadows, spacing, radius and line heights (DS-15), the Tailwind colour values (§5), the PC buttons' 16 px text (DS-11), the prefix list's 104 px (DS-30).
- The ring of a field that has focus: as it is.
- A Select or checkbox with an error: the designs draw no ring on them.

### Data changes

None.

### Steps

1. **Error ring** (DS-47): in `components/ui/input.tsx`, a field with `aria-invalid` has a 3 px ring of `--destructive` at 12%, in light and dark. While it has focus, its ring keeps today's stronger red. In the photo number field the ring is around the number only, and the prefix list stays above it (DS-30).
2. **Select arrow** (DS-47): remove `opacity-50` from the trigger's arrow in `components/ui/select.tsx`.
3. **Account button** (DS-29): 8 px corners (`rounded-md`), a bold letter and a bold name in `components/user-info.tsx`, which the user menu uses too; `text-muted-foreground` on the arrows in `components/nav-user.tsx`.
4. **Header and sidebar** (DS-29): `font-medium` on the current page in `components/ui/breadcrumb.tsx`; `font-bold` on the name in `components/app-logo.tsx`.
5. **Photo number square** (DS-47): `rounded-md` in `pages/entries/caption-card.tsx`.
6. **Tests** (TDR-014), Playwright, because Vitest does no layout: the ring on the tablet and on the staff form's number, and none on a right field or on the prefix list; the arrow; the account button; the breadcrumb and the name; the square.
7. **Measure again** every state of the T-010 board against its design, in the same way: only the differences listed under "Out" are left.

## Decisions taken while planning

- All differences are fixed in one task, as drawn — asked by the user on 2026-12-31; recorded in design-system.md DS-29 and DS-47.
- **While building (2026-12-31):** the prefix list is filled (`bg-background` in light) and above the number, so the ring isn't drawn inside the list, as the EntryForm artboard draws it.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] A text field with an error has the red border and the light red ring, on the tablet and the PC; a field with no error has no ring — tested.
- [x] In the photo number field the ring is on the number only — tested.
- [x] The arrow of a Select is at full strength — tested.
- [x] The account button, the breadcrumb and the sidebar's name look as drawn — tested.
- [x] The photo's number square has 8 px corners — tested.
- [x] Measured again, the T-010 board's states differ from their designs only where a document says so.
- [x] Definition of Done (tasks/README.md) met.
