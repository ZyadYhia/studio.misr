<?php

namespace App\Http\Requests\Roles\Concerns;

use App\Contracts\Repositories\RoleRepositoryContract;
use App\Enums\Locale;
use App\Enums\Role as BuiltInRole;
use Closure;

/**
 * A role's name: trimmed, required, at most 255 characters, unique among the
 * roles and not a built-in role's label in either language, whatever the
 * letter case (PRD 03 D3-57).
 */
trait ValidatesRoleName
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->input('name'))) {
            $this->merge(['name' => trim($this->input('name'))]);
        }
    }

    /**
     * @return array<string, array<mixed>>
     */
    protected function nameRules(RoleRepositoryContract $roles, ?int $ignoreId = null): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                // Compared here, not in SQL: SQLite's lower() only changes
                // English letters (T-033).
                function (string $attribute, mixed $value, Closure $fail) use ($roles, $ignoreId): void {
                    if (! is_string($value)) {
                        return;
                    }

                    $taken = array_map(
                        mb_strtolower(...),
                        [...$roles->namesOfOthers($ignoreId), ...self::builtInLabels()],
                    );

                    if (in_array(mb_strtolower($value), $taken, true)) {
                        $fail(__('roles.screen.validation.name_taken'));
                    }
                },
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function nameMessages(): array
    {
        return [
            'name.required' => __('roles.screen.validation.name_required'),
            // The accounts screen's "too long" text (T-008).
            'name.max' => __('accounts.validation.name_max'),
        ];
    }

    /**
     * The built-in roles' labels in every language (D3-46).
     *
     * @return list<string>
     */
    private static function builtInLabels(): array
    {
        $labels = [];

        foreach (BuiltInRole::cases() as $role) {
            foreach (Locale::cases() as $locale) {
                $labels[] = (string) __("roles.{$role->value}", [], $locale->value);
            }
        }

        return $labels;
    }
}
