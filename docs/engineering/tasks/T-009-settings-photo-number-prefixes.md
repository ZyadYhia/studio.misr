# T-009 — Settings: Photo Number Prefixes

| | |
|---|---|
| Status | To do |
| Depends on | T-004 (reference slice), T-007 |
| References | PRD 00 D22; PRD 02 D2-16, D2-19, D2-22 – D2-24, D2-26, D2-38 – D2-40; PRD 03 permission table ("Manage system settings"); schema.md `photo_number_prefixes`, `photo_numbers`; TDR-006, TDR-011, TDR-018 |

## Goal

The studio owner (and super admin) manage the camera photo number prefixes in a settings screen: several prefixes, at most one default, changes never affect photo numbers already saved.

## Scope

In:
- Settings screen section for prefixes: list, add, change, remove, mark default. Built on T-004's reference slice (list), extended with the write actions.

Out:
- Using prefixes when adding photo numbers (T-010 and T-011).

## Steps

1. **Settings screen** (permission "Manage system settings": owner, super admin).
2. **Add** a prefix (D2-19, D2-22): text value, unique.
3. **Change** a prefix value and **remove** a prefix (D2-24). Photo numbers already saved keep their stored `prefix` / `full_number` (TDR-006) — nothing in `photo_numbers` is touched.
4. **Default** (D2-26): at most one prefix is the default; marking one as default unmarks the previous one, in one transaction.
4b. **Who and limits** (D2-38, D2-39): only owner and super admin. **At least one prefix must always exist**: deleting the last prefix is refused (server-side, in the service, with a clear message). The default may be deleted while others exist; then there is no default until a new one is marked, and the dropdown opens with nothing selected.
5. Validation in Form Requests: required and unique only; **no character or format restrictions** (D2-40).
6. Every change logged through `ActivityLogService` ("settings changed", D3-24) and broadcast on the settings channel (T-007) so open screens (settings, and later the photo-number dropdowns) update live.
7. Tests: Pest for add / change / remove / default rules, permission checks, activity rows, broadcast, and that old photo numbers are unchanged after a prefix change or removal; Playwright for managing prefixes.

## Acceptance criteria

- [ ] Owner / super admin can add, change, remove prefixes and set the default; staff cannot — tested.
- [ ] At least one prefix always exists (deleting the last one is refused); at most one default; deleting the default leaves no default until a new one is marked — tested.
- [ ] Changing or removing a prefix never changes saved photo numbers — tested.
- [ ] Changes are logged and update open screens live.
- [ ] Definition of Done (tasks/README.md) met.
