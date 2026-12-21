<?php

namespace App\Http\Requests\Settings;

use App\DataTransferObjects\Input\UpdatePhotoNumberPrefixData;
use App\Models\PhotoNumberPrefix;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Changes a prefix's value: only owner and super admin (PRD 02 D2-38);
 * required and unique, with no character or format rules (D2-40). Photo
 * numbers already saved keep their value (D2-24).
 */
class UpdatePhotoNumberPrefixRequest extends FormRequest
{
    /**
     * Errors go to their own bag, so the edit row shows them and the add
     * field doesn't (design-system.md DS-32).
     *
     * @var string
     */
    protected $errorBag = 'edit';

    public function authorize(): bool
    {
        return $this->user()?->can('update', PhotoNumberPrefix::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'value' => [
                'required',
                'string',
                Rule::unique('photo_number_prefixes', 'value')->ignore($this->prefixId()),
            ],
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

    public function prefixData(): UpdatePhotoNumberPrefixData
    {
        return new UpdatePhotoNumberPrefixData(
            id: $this->prefixId(),
            value: $this->string('value')->toString(),
        );
    }

    private function prefixId(): int
    {
        return (int) $this->route('prefix');
    }
}
