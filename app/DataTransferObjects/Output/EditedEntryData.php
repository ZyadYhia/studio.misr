<?php

namespace App\DataTransferObjects\Output;

use App\Enums\EntryEditWindow;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * An entry on the edit screen, with what the user may change on it now
 * (PRD 02 D2-59). Times are already in Cairo time (architecture.md §5).
 */
#[TypeScript]
class EditedEntryData extends Data
{
    /**
     * @param  string|null  $mobile  Null when there is none, or without "See customer mobile".
     * @param  string  $date  Cairo day it was entered, YYYY-MM-DD.
     * @param  string  $time  Cairo time it was entered, HH:MM.
     * @param  bool  $isThisYear  Whether the Cairo day is in this year; an earlier one shows its year.
     * @param  string  $enteredBy  The name of the account that saved it.
     * @param  bool  $enteredOnTablet  Whether that is a "عميل" account (D2-59 m).
     * @param  list<EditedPhotoNumberData>  $photoNumbers  In the order they were added.
     * @param  bool  $canEditData  The data and the number of photos.
     * @param  bool  $canAddNumbers  The photo numbers still missing (D2-59 f).
     * @param  string|null  $closesAt  Cairo time the open window ends, HH:MM (D2-59 k).
     * @param  int|null  $secondsLeft  Until then, counted down by the page.
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $extra1,
        public ?string $extra2,
        public ?string $mobile,
        public string $date,
        public string $time,
        public bool $isToday,
        public bool $isYesterday,
        public bool $isThisYear,
        public string $enteredBy,
        public bool $enteredOnTablet,
        public array $photoNumbers,
        public PrintStatusData $print,
        public bool $canEditData,
        public bool $canAddNumbers,
        public EntryEditWindow $window,
        public ?string $closesAt,
        public ?int $secondsLeft,
    ) {}
}
