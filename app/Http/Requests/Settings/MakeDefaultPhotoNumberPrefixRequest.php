<?php

namespace App\Http\Requests\Settings;

use App\Models\PhotoNumberPrefix;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Marks a prefix as the default: only owner and super admin (PRD 02 D2-26,
 * D2-38).
 */
class MakeDefaultPhotoNumberPrefixRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', PhotoNumberPrefix::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    public function prefixId(): int
    {
        return (int) $this->route('prefix');
    }
}
