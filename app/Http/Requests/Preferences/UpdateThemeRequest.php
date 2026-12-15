<?php

namespace App\Http\Requests\Preferences;

use App\Enums\Theme;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Every logged-in user may set their own light/dark choice, the "عميل" tablet
 * account included (DS-9). Null means follow the device (DS-3, DS-7).
 */
class UpdateThemeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'theme' => ['present', 'nullable', Rule::enum(Theme::class)],
        ];
    }

    public function theme(): ?Theme
    {
        return $this->enum('theme', Theme::class);
    }
}
