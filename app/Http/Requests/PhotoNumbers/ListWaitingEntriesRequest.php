<?php

namespace App\Http\Requests\PhotoNumbers;

use App\DataTransferObjects\Input\WaitingFilterData;
use App\Enums\SortOrder;
use App\Http\Requests\Entries\Concerns\DescribesEntryEditor;
use App\Models\PhotoNumber;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Opens the waiting list: "Add photo number" (PRD 02 D2-2, D2-12, D2-45).
 * The search and sort are in the query string, so they are kept together.
 */
class ListWaitingEntriesRequest extends FormRequest
{
    use DescribesEntryEditor;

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
            'search' => ['nullable', 'string'],
            'sort' => ['nullable', Rule::enum(SortOrder::class)],
        ];
    }

    /**
     * A value the page never sends (a changed URL) is left out, not refused:
     * a refused GET would send the user back to the page they came from.
     */
    protected function prepareForValidation(): void
    {
        $this->merge([
            'search' => is_string($this->input('search')) ? $this->input('search') : null,
            'sort' => $this->enum('sort', SortOrder::class)?->value,
        ]);
    }

    public function toData(): WaitingFilterData
    {
        $search = $this->string('search')->trim()->toString();

        return new WaitingFilterData(
            search: $search === '' ? null : $search,
            sort: $this->enum('sort', SortOrder::class) ?? SortOrder::NewestFirst,
            viewer: $this->editor(),
        );
    }
}
