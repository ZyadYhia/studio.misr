# T-035 — Keep the Super Admin's Role Changes When Seeding Again

| | |
|---|---|
| Status | Done |
| Type | Bug |
| Depends on | T-004, T-017 |
| Related | T-019 (first install seeds the database), T-020 (update script: migrations only), T-009 (`FirstPrefixSeeder` already never undoes the owner's changes) |
| References | PRD 03 §2, D3-37, D3-38, D3-59; TDR-010; TDR-011; TDR-017; TDR-014; architecture.md §5, §6; schema.md (spatie tables `roles`, `permissions`, `role_has_permissions`) |
| Design | — (no screen) |

## WHAT — the problem

`RolesAndPermissionsSeeder` resets the permissions of every built-in role each time it runs: it calls `syncPermissions()` with the defaults of `Permission::forRole()` for each role. The super admin can change the studio owner's and staff's permissions on the roles screen (PRD 03 D3-38), and running the seeder again silently removes those changes.

To reproduce:
1. As the super admin, untick «البحث والنسخ» for «موظف» and save.
2. Run `php artisan db:seed`.
3. The permission is ticked again, with no row in the activity history.

Expected: the change stays (PRD 03 D3-59).

## WHY — why it matters, and why now

- A permission the super admin took away comes back without anyone knowing, or one they gave disappears.
- Until T-017 the permissions came only from the seeder, so resetting them did no harm. Since T-017 they can be changed on the screen.
- It must be right before the system is installed at the studio (T-019) and holds real role changes. The user asked for it on 2026-12-22.

## HOW — how we will solve it

### Scope

In:
- `RolesAndPermissionsSeeder` keeps the changes made to the studio owner and staff roles.

Out:
- The update steps (TDR-017, T-020): they stay as they are and don't run the seeder.
- A migration for a new permission: written by the task that adds the permission, as TDR-010 now says. This task adds no permission, so it adds no migration.
- The other seeders: `FirstPrefixSeeder` and the test accounts already create only what is missing.

### Data changes

No table, column or migration. The seeder writes the same spatie tables as today.

### Steps

1. **Seeder** (`database/seeders/RolesAndPermissionsSeeder.php`, TDR-010, D3-59):
   - create the missing permissions, and remember which ones were created in this run;
   - **super admin and "عميل":** `syncPermissions()` with `Permission::forRole()` every time, as today (fixed roles, D3-38);
   - **studio owner and staff:** when the role is created in this run, give it all of `Permission::forRole()`; when it exists already, give it only the permissions created in this run that `Permission::forRole()` lists for it (`givePermissionTo`), and remove nothing;
   - roles created later are not touched;
   - keep clearing spatie's permission cache where it is cleared today (the seeder runs without model events);
   - correct the class comment, which says that it resets the built-in roles' permissions.
2. It isn't a user action, so nothing is written to the activity history, as with the first prefix (TDR-011).
3. **Tests** (Pest, `tests/Feature/Authorization/RolesAndPermissionsTest.php`):
   - a permission removed from staff, and one added to staff, are still so after seeding again; the same for the studio owner;
   - a permission missing from the database is created and given to the roles the table lists it for, while the other changes to those roles stay;
   - the super admin and "عميل" roles get back exactly the table's permissions;
   - a role created later keeps its permissions;
   - the existing "can be run again without duplicating anything" and the permission table tests keep passing.

## Decisions taken while planning

Decided with the user on 2026-12-22:

- **Existing studio owner and staff roles** are not reset; defaults are given only when the role is first created — PRD 03 D3-59, TDR-010.
- **A new permission in a later version** goes to the built-in roles that PRD 03's table gives it to, without touching anything else — PRD 03 D3-59.
- **How it reaches the studio host:** each new permission ships with its own migration; the seeder is not added to the update steps — TDR-010.

**Decided while building (2026-12-26, with the user):**

- **All or nothing:** the seeder runs in one database transaction, so a run that stops halfway saves nothing and the next run still gives the defaults — TDR-010.

## Open questions (answer before starting)

None.

## Acceptance criteria

- [x] Changes made to the studio owner and staff roles' permissions stay after `php artisan db:seed` runs again — tested.
- [x] A permission that didn't exist yet is given to the built-in roles of PRD 03's table, and nothing else about them changes — tested.
- [x] The super admin and "عميل" roles always end with exactly the table's permissions — tested.
- [x] Roles created later are not changed — tested.
- [x] A first seeding of an empty database gives every built-in role the table's permissions, as before — tested.
- [x] Definition of Done (tasks/README.md) met.
