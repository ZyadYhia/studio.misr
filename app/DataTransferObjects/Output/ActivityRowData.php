<?php

namespace App\DataTransferObjects\Output;

use App\Enums\ActivityGroup;
use App\Enums\ActivitySubjectLabel;
use Spatie\LaravelData\Attributes\DataCollectionOf;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One row of the activity history (TDR-011, PRD 03 D3-24, D3-53). Times are
 * already in Cairo time (architecture.md §5).
 */
#[TypeScript]
class ActivityRowData extends Data
{
    /**
     * @param  string  $action  The stored action key, translated by the page.
     * @param  ActivityGroup|null  $group  Gives the badge colour (DS-33).
     * @param  string  $date  Cairo day, YYYY-MM-DD.
     * @param  string  $time  Cairo time, HH:MM.
     * @param  bool  $isToday  Whether the Cairo day is today.
     * @param  string|null  $userName  Who did it; null for «النظام».
     * @param  string|null  $role  Their role when they did it (a built-in role key or a saved role name).
     * @param  string|null  $account  Their username when they did it.
     * @param  string|null  $subjectName  An entry's customer name, an account's name or a typed username.
     * @param  string|null  $subjectRole  A role's stored name: a built-in role key, translated by the page, or a later role's name (D3-53).
     * @param  ActivitySubjectLabel|null  $subjectLabel  A fixed subject text, translated by the page.
     * @param  list<string>  $photoNumbers  The entry's photo numbers.
     * @param  list<ActivityChangeData>  $changes
     */
    public function __construct(
        public int $id,
        public string $action,
        public ?ActivityGroup $group,
        public string $date,
        public string $time,
        public bool $isToday,
        public ?string $userName,
        public ?string $role,
        public ?string $account,
        public ?string $ip,
        public ?string $userAgent,
        public ?string $subjectName,
        public ?string $subjectRole,
        public ?ActivitySubjectLabel $subjectLabel,
        public array $photoNumbers,
        #[DataCollectionOf(ActivityChangeData::class)]
        public array $changes,
    ) {}
}
