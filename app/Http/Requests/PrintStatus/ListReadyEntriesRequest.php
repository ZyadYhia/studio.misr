<?php

namespace App\Http\Requests\PrintStatus;

use App\DataTransferObjects\Input\ReadyFilterData;
use App\DataTransferObjects\Output\ReadyFiltersData;
use App\Enums\SortOrder;
use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

/**
 * Opens the "ready for printing" list: "Mark printed / set back to not
 * printed" (PRD 02 D2-18, D2-45, D2-56). The day and sort are in the query
 * string, so they are kept together.
 */
class ListReadyEntriesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('markPrinted', Entry::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'day' => $this->dayRules(),
            'sort' => ['nullable', Rule::enum(SortOrder::class)],
        ];
    }

    /**
     * A wrong or future day opens today, and a wrong sort the default one
     * (PRD 02 D2-56 c): a refused GET would send the user back to the page
     * they came from.
     */
    protected function prepareForValidation(): void
    {
        $dayIsWrong = Validator::make($this->only('day'), ['day' => $this->dayRules()])->fails();

        $this->merge([
            'day' => $dayIsWrong ? null : $this->input('day'),
            'sort' => $this->enum('sort', SortOrder::class)?->value,
        ]);
    }

    public function toData(): ReadyFilterData
    {
        $today = $this->today();
        $day = $this->filled('day')
            ? CarbonImmutable::createFromFormat('!Y-m-d', $this->string('day')->toString(), $today->getTimezone())
            : null;

        return new ReadyFilterData(
            day: $day?->startOfDay() ?? $today,
            today: $today,
            sort: $this->enum('sort', SortOrder::class) ?? SortOrder::OldestFirst,
        );
    }

    /** The day and sort as the page shows them. */
    public function filters(ReadyFilterData $data): ReadyFiltersData
    {
        return new ReadyFiltersData(
            day: $data->day->toDateString(),
            today: $data->today->toDateString(),
            yesterday: $data->today->subDay()->toDateString(),
            sort: $data->sort,
        );
    }

    /**
     * @return list<string>
     */
    private function dayRules(): array
    {
        return ['bail', 'nullable', 'string', 'date_format:Y-m-d', 'before_or_equal:'.$this->today()->toDateString()];
    }

    /** The start of today in Cairo. */
    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now(Config::string('app.display_timezone'))->startOfDay();
    }
}
