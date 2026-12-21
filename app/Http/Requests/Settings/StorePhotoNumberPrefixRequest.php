<?php

namespace App\Http\Requests\Settings;

use App\DataTransferObjects\Input\CreatePhotoNumberPrefixData;
use App\Models\PhotoNumberPrefix;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Adds a prefix: only owner and super admin (PRD 02 D2-38); required and
 * unique, with no character or format rules (D2-40).
 */
class StorePhotoNumberPrefixRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', PhotoNumberPrefix::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'value' => ['required', 'string', Rule::unique('photo_number_prefixes', 'value')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'value.required' => __('settings.prefixes.required'),
            'value.unique' => __('settings.prefixes.duplicate'),
        ];
    }

    public function prefixData(): CreatePhotoNumberPrefixData
    {
        return new CreatePhotoNumberPrefixData($this->string('value')->toString());
    }
}
