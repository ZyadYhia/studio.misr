<?php

namespace App\Http\Requests\Entries;

use App\Models\Entry;
use App\Models\PhotoNumber;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Opens the customer form: "Enter customer data" (PRD 01 D1-23, PRD 03 D3-8).
 */
class ShowEntryFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Entry::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }

    /**
     * Whether the form shows the photo number part (PRD 01 D1-17).
     */
    public function canAddPhotoNumbers(): bool
    {
        return $this->user()?->can('create', PhotoNumber::class) ?? false;
    }
}
