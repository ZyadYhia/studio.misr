<?php

namespace App\Http\Requests\Entries;

use App\DataTransferObjects\Input\CaptionData;
use App\DataTransferObjects\Input\CreateEntriesData;
use App\DataTransferObjects\Input\NewPhotoNumberData;
use App\Enums\CaptionMode;
use App\Http\Requests\Entries\Concerns\ValidatesCaption;
use App\Models\Entry;
use App\Models\PhotoNumber;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Saves the customer form (PRD 01 D1-2 – D1-29; PRD 02 D2-16, D2-23, D2-49).
 *
 * Shape: `photos` (1 or more, no maximum, D1-29), `mode` (same / different,
 * D1-9) and `captions`: one with the same caption, one per photo with a
 * different caption (D1-26, D1-27). Each caption may carry `photo_numbers`:
 * up to one per photo (same) or one (different), only from a user with
 * "Add photo number" (D1-17); anyone else sending one is refused.
 */
class StoreEntryRequest extends FormRequest
{
    use ValidatesCaption;

    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null || ! $user->can('create', Entry::class)) {
            return false;
        }

        return ! $this->hasPhotoNumbers() || $user->can('create', PhotoNumber::class);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'photos' => ['required', 'integer', 'min:1'],
            'mode' => ['required', Rule::enum(CaptionMode::class)],
            'captions' => ['required', 'array', 'list', 'size:'.$this->captionCount()],
            'captions.*' => ['required', 'array'],
            'captions.*.name' => ['required', 'string', $this->nameRule()],
            'captions.*.mobile' => ['nullable', 'string', $this->mobileRule()],
            'captions.*.extra_1' => ['nullable', 'string', $this->extraRule()],
            'captions.*.extra_2' => ['nullable', 'string', $this->extraRule()],
            'captions.*.photo_numbers' => ['sometimes', 'array', 'list', 'max:'.$this->photoNumbersPerCaption()],
            'captions.*.photo_numbers.*' => ['required', 'array'],
            'captions.*.photo_numbers.*.prefix' => ['required', 'string', Rule::exists('photo_number_prefixes', 'value')],
            'captions.*.photo_numbers.*.number' => ['required', 'string', $this->photoNumberRule()],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'captions.*.name.required' => __('entries.validation.name_required'),
            'captions.*.photo_numbers.*.prefix.required' => __('entries.validation.prefix'),
            'captions.*.photo_numbers.*.prefix.exists' => __('entries.validation.prefix'),
            'captions.*.photo_numbers.*.number.required' => __('entries.validation.english_digits'),
        ];
    }

    public function toData(): CreateEntriesData
    {
        /** @var list<array{name: string, mobile?: string|null, extra_1?: string|null, extra_2?: string|null, photo_numbers?: list<array{prefix: string, number: string}>}> $captions */
        $captions = $this->validated('captions');

        return new CreateEntriesData(
            photos: $this->integer('photos'),
            mode: CaptionMode::from($this->string('mode')->value()),
            captions: array_map(fn (array $caption): CaptionData => new CaptionData(
                name: $caption['name'],
                mobile: $caption['mobile'] ?? null,
                extra1: $caption['extra_1'] ?? null,
                extra2: $caption['extra_2'] ?? null,
                photoNumbers: array_map(
                    fn (array $photoNumber): NewPhotoNumberData => new NewPhotoNumberData($photoNumber['prefix'], $photoNumber['number']),
                    $caption['photo_numbers'] ?? [],
                ),
            ), $captions),
            createdBy: $this->creator()->id,
        );
    }

    /**
     * The logged-in user, the "عميل" account on the tablet (schema.md
     * `entries.created_by`). authorize() has already required one.
     */
    private function creator(): User
    {
        $user = $this->user();

        if (! $user instanceof User) {
            throw new AuthorizationException;
        }

        return $user;
    }

    /**
     * One caption, or one per photo with a different caption per photo.
     */
    private function captionCount(): int
    {
        return $this->input('mode') === CaptionMode::Different->value ? max(1, $this->integer('photos')) : 1;
    }

    /**
     * One photo number per photo: all on the one caption (same), or one
     * under each photo's caption (different).
     */
    private function photoNumbersPerCaption(): int
    {
        return $this->input('mode') === CaptionMode::Different->value ? 1 : max(1, $this->integer('photos'));
    }

    private function hasPhotoNumbers(): bool
    {
        $captions = $this->input('captions');

        if (! is_array($captions)) {
            return false;
        }

        foreach ($captions as $caption) {
            if (is_array($caption) && ! empty($caption['photo_numbers'])) {
                return true;
            }
        }

        return false;
    }
}
