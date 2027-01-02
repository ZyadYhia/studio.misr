<?php

namespace App\Http\Requests\Entries;

use App\DataTransferObjects\Input\AddedPhotoNumberData;
use App\DataTransferObjects\Input\CorrectedPhotoNumberData;
use App\DataTransferObjects\Input\EntryFieldsData;
use App\DataTransferObjects\Input\UpdateEntryData;
use App\Http\Requests\Entries\Concerns\DescribesEntryEditor;
use App\Http\Requests\Entries\Concerns\ValidatesCaption;
use App\Models\Entry;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Arr;
use Illuminate\Validation\NestedRules;
use Illuminate\Validation\Rule;

/**
 * Saves the edit screen (PRD 02 D2-35, D2-44, D2-59).
 *
 * Shape: `version`, and the parts the user may change: `fields` (the data and
 * `photos_expected`), `corrected` (saved numbers, by ID), `added` (missing
 * numbers, each with `printed` when its photo is) and `printed` (IDs of the
 * saved photos that are printed). A part sent without its permission is
 * refused; the 10 minutes, the version and how many numbers fit are the
 * service's, inside its transaction (architecture.md §5).
 */
class UpdateEntryRequest extends FormRequest
{
    use DescribesEntryEditor, ValidatesCaption;

    public function authorize(): bool
    {
        if (! ($this->user()?->can('edit', Entry::class) ?? false)) {
            return false;
        }

        $editor = $this->editor();

        return ($editor->editsRecent || $editor->editsAny || ! $this->has('fields'))
            && ($editor->correctsOwnRecent || $editor->correctsAny || ! $this->filled('corrected'))
            && ($editor->addsNumbers || ! $this->filled('added'))
            && ($editor->changesPrintStatus || ! $this->sendsPrintStatus());
    }

    /**
     * @return array<string, ValidationRule|NestedRules|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'version' => ['required', 'integer'],
            'fields' => ['sometimes', 'required', 'array'],
            'fields.name' => ['required_with:fields', 'string', $this->nameRule()],
            'fields.mobile' => ['nullable', 'string', $this->mobileRule()],
            'fields.extra_1' => ['nullable', 'string', $this->extraRule()],
            'fields.extra_2' => ['nullable', 'string', $this->extraRule()],
            'fields.photos_expected' => ['required_with:fields', 'integer', 'min:1'],
            'corrected' => ['sometimes', 'array', 'list'],
            'corrected.*' => ['required', 'array'],
            'corrected.*.id' => ['required', 'integer', 'distinct'],
            'corrected.*.prefix' => Rule::forEach(fn (mixed $value, string $attribute): array => [
                'required',
                'string',
                ...($this->isSavedPrefix($attribute, $value) ? [] : [Rule::exists('photo_number_prefixes', 'value')]),
            ]),
            'corrected.*.number' => ['required', 'string', $this->photoNumberRule()],
            'added' => ['sometimes', 'array', 'list'],
            'added.*' => ['required', 'array'],
            'added.*.prefix' => ['required', 'string', Rule::exists('photo_number_prefixes', 'value')],
            'added.*.number' => ['required', 'string', $this->photoNumberRule()],
            'added.*.printed' => ['sometimes', 'boolean'],
            // Empty sets every photo back.
            'printed' => ['sometimes', 'array', 'list'],
            'printed.*' => ['required', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'fields.name.required_with' => __('entries.validation.name_required'),
            'corrected.*.prefix.required' => __('entries.validation.prefix'),
            'corrected.*.prefix.exists' => __('entries.validation.prefix'),
            'corrected.*.number.required' => __('edit_entry.numbers.emptied'),
            'added.*.prefix.required' => __('entries.validation.prefix'),
            'added.*.prefix.exists' => __('entries.validation.prefix'),
            'added.*.number.required' => __('entries.validation.english_digits'),
        ];
    }

    public function toData(): UpdateEntryData
    {
        /** @var array{
         *     fields?: array{name: string, mobile?: string|null, extra_1?: string|null, extra_2?: string|null, photos_expected: int|string},
         *     corrected?: list<array{id: int|string, prefix: string, number: string}>,
         *     added?: list<array{prefix: string, number: string, printed?: bool|int|string}>,
         *     printed?: list<int|string>,
         * } $sent
         */
        $sent = $this->validated();
        $editor = $this->editor();
        $fields = $sent['fields'] ?? null;

        return new UpdateEntryData(
            entryId: $this->entry()->id,
            version: $this->integer('version'),
            editor: $editor,
            fields: $fields === null ? null : new EntryFieldsData(
                name: $fields['name'],
                extra1: $fields['extra_1'] ?? null,
                extra2: $fields['extra_2'] ?? null,
                mobile: $fields['mobile'] ?? null,
                withMobile: $editor->seesMobile && array_key_exists('mobile', $fields),
                photosExpected: (int) $fields['photos_expected'],
            ),
            corrected: array_map(
                fn (array $number): CorrectedPhotoNumberData => new CorrectedPhotoNumberData((int) $number['id'], $number['prefix'], $number['number']),
                $sent['corrected'] ?? [],
            ),
            added: array_map(
                fn (array $number): AddedPhotoNumberData => new AddedPhotoNumberData($number['prefix'], $number['number'], (bool) ($number['printed'] ?? false)),
                $sent['added'] ?? [],
            ),
            printed: isset($sent['printed']) ? array_map(intval(...), $sent['printed']) : null,
        );
    }

    /** For the saved photos, or for a number added in this save. */
    private function sendsPrintStatus(): bool
    {
        return $this->has('printed')
            || Arr::whereNotNull(Arr::wrap($this->input('added.*.printed'))) !== [];
    }

    /**
     * Whether this is the prefix the same number was saved with: it may stay
     * after it was removed from the settings (PRD 02 D2-59 g).
     */
    private function isSavedPrefix(string $attribute, mixed $prefix): bool
    {
        $id = $this->input(preg_replace('/prefix$/', 'id', $attribute));

        return is_numeric($id) && $this->entry()->photoNumbers->find((int) $id)?->prefix === $prefix;
    }

    private function entry(): Entry
    {
        $entry = $this->route('entry');

        if (! $entry instanceof Entry) {
            throw new AuthorizationException;
        }

        return $entry;
    }
}
