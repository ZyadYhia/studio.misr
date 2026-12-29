<?php

namespace App\Http\Requests\PhotoNumbers;

use App\DataTransferObjects\Input\AddPhotoNumbersData;
use App\DataTransferObjects\Input\NewPhotoNumberData;
use App\Http\Requests\Entries\Concerns\DescribesEntryEditor;
use App\Http\Requests\Entries\Concerns\ValidatesCaption;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Adds photo numbers to a waiting entry (PRD 02 D2-1, D2-14, D2-16, D2-23,
 * D2-39, D2-49). A number already used today is not refused (D2-3); how many
 * still fit is checked by the service, inside its transaction (D2-54).
 */
class AddPhotoNumbersRequest extends FormRequest
{
    use DescribesEntryEditor, ValidatesCaption;

    public function authorize(): bool
    {
        return $this->user()?->can('create', PhotoNumber::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'photo_numbers' => ['required', 'array', 'list'],
            'photo_numbers.*' => ['required', 'array'],
            'photo_numbers.*.prefix' => ['required', 'string', Rule::exists('photo_number_prefixes', 'value')],
            'photo_numbers.*.number' => ['required', 'string', $this->photoNumberRule()],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'photo_numbers.*.prefix.required' => __('entries.validation.prefix'),
            'photo_numbers.*.prefix.exists' => __('entries.validation.prefix'),
            'photo_numbers.*.number.required' => __('entries.validation.english_digits'),
        ];
    }

    public function toData(): AddPhotoNumbersData
    {
        $user = $this->user();
        $entry = $this->route('entry');

        if (! $user instanceof User || ! $entry instanceof Entry) {
            throw new AuthorizationException;
        }

        /** @var list<array{prefix: string, number: string}> $photoNumbers */
        $photoNumbers = $this->validated('photo_numbers');

        return new AddPhotoNumbersData(
            entryId: $entry->id,
            photoNumbers: array_map(
                fn (array $photoNumber): NewPhotoNumberData => new NewPhotoNumberData($photoNumber['prefix'], $photoNumber['number']),
                $photoNumbers,
            ),
            assignedBy: $user->id,
        );
    }
}
