<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * Who is looking at or editing an entry, and what their permissions let them
 * do (PRD 02 D2-59 i). The form request fills it from the policies; the
 * service adds the 10 minutes (architecture.md §5).
 */
class EntryEditorData extends Data
{
    public function __construct(
        public int $userId,
        public bool $editsRecent,
        public bool $editsAny,
        public bool $correctsOwnRecent,
        public bool $correctsAny,
        public bool $addsNumbers,
        public bool $changesPrintStatus,
        public bool $seesMobile,
    ) {}

    /** Whether they have any permission to change a saved entry. */
    public function edits(): bool
    {
        return $this->editsRecent || $this->editsAny || $this->correctsOwnRecent || $this->correctsAny;
    }
}
