<?php

namespace App\Http\Requests\ActivityLog;

use App\DataTransferObjects\Input\ActivityFilterData;
use App\DataTransferObjects\Output\ActivityFiltersData;
use App\Enums\ActivityFilterError;
use App\Enums\ActivityGroup;
use App\Enums\Role;
use App\Enums\SortOrder;
use App\Models\Entry;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Spatie\Activitylog\Models\Activity;

/**
 * The activity history's filters, sort and page (PRD 03 D3-36, D3-51 –
 * D3-53; PRD 02 D2-45), all in the query string so they are kept while
 * paging.
 */
class ListActivityRequest extends FormRequest
{
    /** The «النظام» choice of the user filter: rows with no user (D3-52). */
    public const string SYSTEM = 'system';

    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Activity::class) ?? false;
    }

    /** What was wrong with the filters, if anything (PRD 03 D3-54). */
    private ?ActivityFilterError $filterError = null;

    /** The days of a backwards range, shown back in the date fields. */
    private ?string $typedFrom = null;

    private ?string $typedTo = null;

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->filterRules();
    }

    /**
     * An invalid filter is left out of the search and reported, never
     * refused (PRD 03 D3-54): a refused GET would send the page back with
     * its old rows. A "From" day after the "To" day leaves both dates out;
     * a page below 1 just opens page 1.
     */
    protected function prepareForValidation(): void
    {
        $dropped = [];

        foreach ($this->filterRules() as $key => $rules) {
            if ($this->filled($key) && Validator::make($this->only($key), [$key => $rules])->fails()) {
                $dropped[$key] = null;

                if ($key !== 'page') {
                    $this->filterError = ActivityFilterError::Invalid;
                }
            }
        }

        $this->merge($dropped);

        $from = $this->filled('from') ? $this->string('from')->toString() : null;
        $to = $this->filled('to') ? $this->string('to')->toString() : null;

        // Both are Y-m-d here, so comparing the text compares the days.
        if ($from !== null && $to !== null && $from > $to) {
            $this->typedFrom = $from;
            $this->typedTo = $to;
            $this->filterError = ActivityFilterError::Range;
            $this->merge(['from' => null, 'to' => null]);
        }
    }

    /**
     * Each filter's own rules, checked one by one so a bad value only leaves
     * that filter out (D3-54).
     *
     * @return array<string, list<ValidationRule|string>>
     */
    private function filterRules(): array
    {
        return [
            'user' => ['nullable', 'exclude_if:user,'.self::SYSTEM, 'integer', 'exists:users,id'],
            'group' => ['nullable', Rule::enum(ActivityGroup::class)],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d'],
            'photo_number' => ['nullable', 'string', 'max:100'],
            'entry' => ['nullable', 'integer', 'exists:entries,id'],
            'sort' => ['nullable', Rule::enum(SortOrder::class)],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function toData(): ActivityFilterData
    {
        $user = $this->string('user')->toString();

        return new ActivityFilterData(
            userId: ctype_digit($user) ? (int) $user : null,
            systemOnly: $user === self::SYSTEM,
            group: $this->enum('group', ActivityGroup::class),
            from: $this->day('from'),
            to: $this->day('to'),
            photoNumber: $this->filled('photo_number') ? trim($this->string('photo_number')->toString()) : null,
            entryId: $this->filled('entry') ? $this->integer('entry') : null,
            sort: $this->enum('sort', SortOrder::class) ?? SortOrder::NewestFirst,
            page: $this->filled('page') ? $this->integer('page') : 1,
            seesMobile: $this->user()?->can('seeMobile', Entry::class) ?? false,
        );
    }

    /**
     * The filters as the page shows them, from the data toData() gave, with
     * what was wrong with them (D3-54). A backwards range is shown as typed,
     * though it isn't searched.
     */
    public function filters(ActivityFilterData $data): ActivityFiltersData
    {
        return new ActivityFiltersData(
            user: $this->filled('user') ? $this->string('user')->toString() : null,
            group: $data->group,
            from: $this->typedFrom ?? $data->from?->toDateString(),
            to: $this->typedTo ?? $data->to?->toDateString(),
            photoNumber: $data->photoNumber,
            entry: $data->entryId,
            sort: $data->sort,
            error: $this->filterError,
        );
    }

    /**
     * Super admin accounts are in the user filter for the super admin only
     * (PRD 03 D3-52).
     */
    public function withSuperAdmins(): bool
    {
        $user = $this->user();

        return $user instanceof User && $user->hasRole(Role::SuperAdmin);
    }

    private function day(string $key): ?CarbonImmutable
    {
        if (! $this->filled($key)) {
            return null;
        }

        $day = CarbonImmutable::createFromFormat('!Y-m-d', $this->string($key)->toString(), Config::string('app.display_timezone'));

        return $day;
    }
}
