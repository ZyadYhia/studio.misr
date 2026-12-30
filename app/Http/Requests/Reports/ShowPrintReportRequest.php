<?php

namespace App\Http\Requests\Reports;

use App\DataTransferObjects\Input\PrintReportFilterData;
use App\DataTransferObjects\Output\PrintReportFiltersData;
use App\Enums\ActivityFilterError;
use App\Enums\PrintReportPeriod;
use App\Enums\SortOrder;
use App\Models\PrintEvent;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

/**
 * Opens the printing report: "View printing report" (PRD 00 D16, PRD 02
 * D2-58). The period and the sort are in the query string.
 */
class ShowPrintReportRequest extends FormRequest
{
    /** What was wrong with the choices, if anything (PRD 03 D3-54). */
    private ?ActivityFilterError $filterError = null;

    /** The days of a backwards range, shown back in the date fields. */
    private ?string $typedFrom = null;

    private ?string $typedTo = null;

    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', PrintEvent::class) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->filterRules();
    }

    /**
     * A wrong value is left out and reported, never refused, as in the
     * activity history (PRD 03 D3-54). With a wrong date the report shows
     * today (PRD 02 D2-58 e). «عرض المزيد» is not a filter: a wrong value is
     * as if not pressed.
     */
    protected function prepareForValidation(): void
    {
        $this->dropWrong(['period', 'sort', 'page']);

        // Only the dates of the chosen period count.
        $dates = match ($this->period()) {
            PrintReportPeriod::Day => ['day'],
            PrintReportPeriod::Range => ['from', 'to'],
            default => [],
        };
        $this->merge(array_fill_keys(array_diff(['day', 'from', 'to'], $dates), null));

        if ($this->dropWrong($dates)) {
            $this->showToday();
        }

        $from = $this->text('from');
        $to = $this->text('to');

        // Both are Y-m-d here, so comparing the text compares the days.
        if ($from !== null && $to !== null && $from > $to) {
            $this->typedFrom = $from;
            $this->typedTo = $to;
            $this->filterError = ActivityFilterError::Range;
            $this->showToday();
        }

        // A day or a range without its date.
        if ($dates !== [] && ! $this->anyFilled($dates)) {
            $this->showToday();
        }
    }

    public function toData(): PrintReportFilterData
    {
        return new PrintReportFilterData(
            period: $this->period(),
            day: $this->day('day'),
            from: $this->day('from'),
            to: $this->day('to'),
            sort: $this->enum('sort', SortOrder::class) ?? SortOrder::NewestFirst,
            page: $this->filled('page') ? $this->integer('page') : 1,
            today: $this->today(),
        );
    }

    /**
     * The choices as the page shows them. A backwards range is shown as
     * typed, though the report is today's.
     */
    public function filters(PrintReportFilterData $data): PrintReportFiltersData
    {
        return new PrintReportFiltersData(
            period: $this->typedFrom === null ? $data->period : PrintReportPeriod::Range,
            day: $data->day?->toDateString(),
            from: $this->typedFrom ?? $data->from?->toDateString(),
            to: $this->typedTo ?? $data->to?->toDateString(),
            sort: $data->sort,
            page: $data->page,
            today: $data->today->toDateString(),
            error: $this->filterError,
        );
    }

    private function showToday(): void
    {
        $this->merge(['period' => null, 'day' => null, 'from' => null, 'to' => null]);
    }

    /**
     * @param  list<string>  $keys
     * @return bool Whether one was wrong.
     */
    private function dropWrong(array $keys): bool
    {
        $wrong = array_filter(
            $keys,
            fn (string $key): bool => $this->filled($key)
                && Validator::make($this->only($key), [$key => $this->filterRules()[$key]])->fails(),
        );

        $this->merge(array_fill_keys($wrong, null));

        if (array_diff($wrong, ['page']) !== []) {
            $this->filterError = ActivityFilterError::Invalid;
        }

        return $wrong !== [];
    }

    /**
     * Each value's own rules, checked one by one so a bad one only leaves
     * itself out.
     *
     * @return array<string, list<ValidationRule|string>>
     */
    private function filterRules(): array
    {
        $day = ['bail', 'nullable', 'string', 'date_format:Y-m-d', 'before_or_equal:'.$this->today()->toDateString()];

        return [
            'period' => ['nullable', Rule::enum(PrintReportPeriod::class)],
            'day' => $day,
            'from' => $day,
            'to' => $day,
            'sort' => ['nullable', Rule::enum(SortOrder::class)],
            'page' => ['nullable', 'integer', 'between:1,10000'],
        ];
    }

    private function period(): PrintReportPeriod
    {
        return $this->enum('period', PrintReportPeriod::class) ?? PrintReportPeriod::Today;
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
