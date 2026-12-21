<?php

namespace App\Http\Requests\Settings;

use App\Models\PhotoNumberPrefix;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Removes a prefix: only owner and super admin (PRD 02 D2-38). The "last
 * prefix" rule is the service's (D2-39).
 */
class DeletePhotoNumberPrefixRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('delete', PhotoNumberPrefix::class) ?? false;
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
