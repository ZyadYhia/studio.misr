# T-062 — A Photo Number Just Typed Has Its Print Control Before the Save

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-014, T-025, T-036 |
| Related | T-014 (built the print controls and the missing number fields) |
| References | PRD 02 D2-34, D2-35, D2-36, D2-42, D2-43, D2-53, D2-59 d, f, i; architecture.md §5, §6; schema.md `photo_numbers.print_status`, `print_events`; design-system.md DS-39, DS-44; TDR-014 |
| Design | [Edit entry](https://claude.ai/artifact/9GiQ2y5sMcPDNeXzGDAYzV#artboard-EditEntry) — screen designs canvas. **Every state:** [T-014 · تعديل البيانات وتصحيح رقم الصورة](https://claude.ai/artifact/KVPRCy6JRpxeF2zXeLjfmc#artboard-T014) — screens by task. **In the workflow:** [البحث والتعديل](https://claude.ai/artifact/5VTRPGDMgK8Bh7pYkeWzQv#artboard-Area-Search) — screens by workflow. This state has no frame of its own: it is the drawn control, one per photo number, and design-system.md DS-44 describes it. |

## WHAT — the problem

On the edit screen, the studio owner types the last missing photo number of an entry. The print control opens for the photo numbers saved before, but the number just typed has none until it is saved, so marking it printed takes a second save. An entry with no saved number shows no print control at all, also after its number is typed. Every photo should be markable in the one save (PRD 02 D2-42, D2-59 d). Found in the browser QA of WF-06 on 2027-01-02 (`main` @ `eccec64`, finding b1, TC-29).

**To reproduce:** as the owner, open «تعديل» for an entry with 1 of 2 photo numbers and type the second: there is one control instead of two.

**Cause:** the controls are made from the saved numbers only (`resources/js/pages/entries/edit/edit-form.tsx`, `count-and-print.tsx`), and `PUT /entries/{entry}` takes the printed photos by ID (`printed`), which a number not saved yet doesn't have.

## WHY — why it matters, and why now

- The owner has to save twice for one customer, and after the first save the entry sits in "ready for printing" although its photos were printed.
- The user decided on 2027-01-02 that the last number and «تمت الطباعة» are saved together, for every photo. It is the only finding that keeps WF-06 from passing with no finding.

## HOW — how we will solve it

### Scope

In:
- A print control on the edit screen for each missing number that is typed, and saving its status in the same save.

Out:
- The staff form, the waiting list's dialog, the photo dialog of search and the ready list.
- Who may change the print status, and the rule that no photo is marked while a number is missing (D2-42).

### Data changes

None.

### Steps

1. **Request** (`UpdateEntryRequest`): each item of `added` may carry `printed` (boolean). Sent without the permission to change the print status, the save is refused, like `printed`.
2. **Service** (`EntryService::update`): after the numbers are added, the new numbers marked printed join the printed photos and go through `PrintStatusService::setPrinted` in the same transaction: one print event for each photo, one version step, and the refusal while a number is missing. When `printed` isn't sent, the saved photos keep their status.
3. **Screen** (`edit-form.tsx`, `count-and-print.tsx`): after the saved photos, a control for each missing number that is typed, with the number as it is typed. It follows the same rule as the others: «تمت الطباعة» opens once every missing number is typed. Emptying the field drops the control and its choice.
4. **Tests** (TDR-014): Pest for the last number added and printed in one save, for an entry with no number before, for the other photos keeping their status, for the refusal while a number is missing and for the permission; Vitest for the controls and what is sent; Playwright for the whole flow.

## Decisions taken while planning

- **Every photo in one save**, the numbers just typed too — decided with the user on 2027-01-02; recorded in PRD 02 D2-42 and design-system.md DS-44.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] With 1 of 2 numbers saved, typing the second shows a control for each photo, and one save stores the number and both photos printed — tested. *Proof:* `EditEntryTest` "saves the last number and every photo printed together"; Vitest `entries/edit` "gives a number just typed its own control, saved with it"; `edit.spec.ts` "the owner saves the last number and both photos printed at once".
- [x] An entry with no saved number shows the control once its number is typed, and one save stores both — tested. *Proof:* `EditEntryTest` "saves the only number of an entry printed"; Vitest `entries/edit` "drops the control and its choice when the number is emptied"; seen in the browser.
- [x] While a number is still missing, no photo can be marked printed, on the screen and on the server — tested. *Proof:* `EditEntryTest` "saves nothing when an added photo is marked while another number is missing"; Vitest `entries/edit` "gives a number just typed its own control, saved with it".
- [x] Marking only the new photo leaves the status of the others as it was — tested. *Proof:* `EditEntryTest` "marks only the added photos that say so, and leaves the saved ones as they were".
- [x] Without the permission to change the print status there is no control, and the server refuses the change — tested. *Proof:* `EditEntryTest` "refuses the status of an added number without the permission"; Vitest `entries/edit` "gives a typed number no control without the permission".
- [x] Definition of Done (tasks/README.md) met. *Proof:* `composer check`, `npm run build` and `npm run test:e2e` (133) pass; the control compared with the T-014 board in light, dark, English and at 390 px.
