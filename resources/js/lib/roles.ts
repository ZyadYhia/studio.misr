import type { TFunction } from 'i18next';

// Every built-in role (App\Enums\Role): a role missing here fails the type check.
const builtIn: Record<App.Enums.Role, true> = {
    super_admin: true,
    studio_owner: true,
    staff: true,
    client: true,
};

/**
 * The label of the account's role (PRD 03 D3-46): a built-in role by its
 * translation under `roles` (TDR-013), a role made later by its saved name.
 */
export function roleLabel(t: TFunction, role: string | null): string {
    if (role === null) {
        return '';
    }

    return Object.hasOwn(builtIn, role) ? t(`roles.${role}`) : role;
}
