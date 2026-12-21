<?php

namespace App\Http\Requests\Roles\Concerns;

use App\Enums\Locale;
use App\Enums\Role as BuiltInRole;
use Closure;
use Illuminate\Validation\Rule;

/**
 * A role's name: trimmed, required, at most 255 characters, unique among the
 * roles and not a built-in role's label in either language (PRD 03 D3-56).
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
    protected function nameRules(?int $ignoreId = null): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('roles', 'name')->ignore($ignoreId),
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (in_array($value, self::builtInLabels(), true)) {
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
            'name.unique' => __('roles.screen.validation.name_taken'),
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
