<?php

namespace App\Http\Requests\Entries;

use App\DataTransferObjects\Input\SearchFilterData;
use App\DataTransferObjects\Output\SearchFiltersData;
use App\Enums\ActivityFilterError;
use App\Enums\SearchPeriod;
use App\Enums\SearchStatus;
use App\Enums\SortOrder;
use App\Http\Requests\Entries\Concerns\DescribesEntryEditor;
use App\Models\Entry;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Spatie\Activitylog\Models\Activity;

/**
 * Opens the search: "Search and copy" (PRD 02 D2-5, D2-30, D2-57). Every
 * filter is in the query string, so they are kept together.
 */
class SearchEntriesRequest extends FormRequest
{
    use DescribesEntryEditor;

    /** What was wrong with the filters, if anything (PRD 03 D3-54). */
    private ?ActivityFilterError $filterError = null;

    /** The days of a backwards range, shown back in the date fields. */
    private ?string $typedFrom = null;

    private ?string $typedTo = null;

    public function authorize(): bool
    {
        return $this->user()?->can('search', Entry::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->filterRules();
    }

    /**
     * A wrong filter is left out of the search and reported, never refused,
     * as in the activity history (PRD 02 D2-57 h, PRD 03 D3-54). «عرض الأقدم»
     * and «عرض المزيد» are not filters: a wrong value is as if not pressed.
     */
    protected function prepareForValidation(): void
    {
        if (! $this->canSeeMobile()) {
            $this->merge(['mobile' => null]);
        }

        $dropped = [];

        foreach ($this->filterRules() as $key => $rules) {
            if ($this->filled($key) && Validator::make($this->only($key), [$key => $rules])->fails()) {
                $dropped[$key] = null;

                if (! in_array($key, ['older', 'page'], true)) {
                    $this->filterError = ActivityFilterError::Invalid;
                }
            }
        }

        $this->merge($dropped);

        // A quick pick is a whole period on its own.
        if ($this->filled('period')) {
            $this->merge(['from' => null, 'to' => null]);
        }

        $from = $this->text('from');
        $to = $this->text('to');

        // Both are Y-m-d here, so comparing the text compares the days.
        if ($from !== null && $to !== null && $from > $to) {
            $this->typedFrom = $from;
            $this->typedTo = $to;
            $this->filterError = ActivityFilterError::Range;
            $this->merge(['from' => null, 'to' => null]);
        }
    }

    public function toData(): SearchFilterData
    {
        return new SearchFilterData(
            photoNumber: $this->text('photo_number'),
            name: $this->text('name'),
            mobile: $this->text('mobile'),
            status: $this->enum('status', SearchStatus::class),
            period: $this->enum('period', SearchPeriod::class),
            from: $this->day('from'),
            to: $this->day('to'),
            older: $this->boolean('older'),
            sort: $this->enum('sort', SortOrder::class) ?? SortOrder::NewestFirst,
            page: $this->filled('page') ? $this->integer('page') : 1,
            withMobile: $this->canSeeMobile(),
            viewer: $this->editor(),
            today: $this->today(),
        );
    }

    /**
     * The filters as the page shows them, with what was wrong with them. A
     * backwards range is shown as typed, though it isn't searched.
     */
    public function filters(SearchFilterData $data): SearchFiltersData
    {
        return new SearchFiltersData(
            photoNumber: $data->photoNumber,
            name: $data->name,
            mobile: $data->mobile,
            status: $data->status,
            period: $data->period,
            from: $this->typedFrom ?? $data->from?->toDateString(),
            to: $this->typedTo ?? $data->to?->toDateString(),
            older: $data->older,
            sort: $data->sort,
            page: $data->page,
            today: $data->today->toDateString(),
            error: $this->filterError,
        );
    }

    public function canMarkPrinted(): bool
    {
        return $this->user()?->can('markPrinted', Entry::class) ?? false;
    }

    /** The «السجل» link of a result (PRD 03 D3-36). */
    public function canViewHistory(): bool
    {
        return $this->user()?->can('viewAny', Activity::class) ?? false;
    }

    private function canSeeMobile(): bool
    {
        return $this->user()?->can('seeMobile', Entry::class) ?? false;
    }

    /**
     * Each filter's own rules, checked one by one so a bad value only leaves
     * that filter out.
     *
     * @return array<string, list<ValidationRule|string>>
     */
    private function filterRules(): array
    {
        $day = ['bail', 'nullable', 'string', 'date_format:Y-m-d', 'before_or_equal:'.$this->today()->toDateString()];

        return [
            'photo_number' => ['nullable', 'string'],
            'name' => ['nullable', 'string'],
            'mobile' => ['nullable', 'string'],
            'status' => ['nullable', Rule::enum(SearchStatus::class)],
            'period' => ['nullable', Rule::enum(SearchPeriod::class)],
            'from' => $day,
            'to' => $day,
            'older' => ['nullable', 'boolean'],
            'sort' => ['nullable', Rule::enum(SortOrder::class)],
            'page' => ['nullable', 'integer', 'between:1,10000'],
        ];
    }

    private function text(string $key): ?string
    {
        $text = $this->string($key)->trim()->toString();

        return $text === '' ? null : $text;
    }

    private function day(string $key): ?CarbonImmutable
    {
        $day = $this->text($key);

        return $day === null
            ? null
            : CarbonImmutable::createFromFormat('!Y-m-d', $day, $this->today()->getTimezone())?->startOfDay();
    }

    /** The start of today in Cairo. */
    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now(Config::string('app.display_timezone'))->startOfDay();
    }
}
