<?php

namespace App\Http\Requests\Preferences;

use App\Enums\Locale;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Every logged-in user may set their own language (PRD 00 D21). The "عميل"
 * tablet never sends this: its switch is temporary (PRD 01 D1-24, TDR-013).
 */
class UpdateLocaleRequest extends FormRequest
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
            'locale' => ['required', Rule::enum(Locale::class)],
        ];
    }

    public function locale(): Locale
    {
        return $this->enum('locale', Locale::class) ?? Locale::Arabic;
    }
}
