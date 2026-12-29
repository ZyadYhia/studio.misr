<?php

namespace App\Services\Concerns;

use App\DataTransferObjects\Input\EntryEditorData;
use App\DataTransferObjects\Output\EntryEditAccessData;
use App\Models\Entry;
use App\Models\PhotoNumber;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * The 10 minutes for editing an entry's data and for correcting an own photo
 * number, each counted on its own from when it was saved, with the server's
 * clock (PRD 02 D2-4, D2-10, D2-59 b; architecture.md §5).
 */
trait ChecksEditTime
{
    private const int EDIT_MINUTES = 10;

    private function canEditData(Entry $entry, EntryEditorData $editor): bool
    {
        return $editor->editsAny || ($editor->editsRecent && $this->isInTime($entry->created_at));
    }

    private function canCorrect(PhotoNumber $photoNumber, EntryEditorData $editor): bool
    {
        return $editor->correctsAny || $this->isOwnInTime($photoNumber, $editor);
    }

    /** Added by the user less than 10 minutes ago (D2-4). */
    private function isOwnInTime(PhotoNumber $photoNumber, EntryEditorData $editor): bool
    {
        return $editor->correctsOwnRecent
            && $photoNumber->assigned_by === $editor->userId
            && $this->isInTime($photoNumber->created_at);
    }

    /**
     * Missing numbers are added where the numbers or the data are open, never
     * on a screen locked but for the user's own number (D2-59 b, f).
     */
    private function canAddNumbers(Entry $entry, EntryEditorData $editor): bool
    {
        return $editor->addsNumbers && ($editor->correctsAny || $this->canEditData($entry, $editor));
    }

    /** What «تعديل» needs on a list; null for a user who never edits. */
    private function editAccess(Entry $entry, EntryEditorData $viewer): ?EntryEditAccessData
    {
        if (! $viewer->edits()) {
            return null;
        }

        $ownNumbers = $entry->photoNumbers
            ->filter(fn (PhotoNumber $number): bool => $this->isOwnInTime($number, $viewer))
            ->map(fn (PhotoNumber $number): int => $this->secondsLeft($number->created_at));

        return new EntryEditAccessData(
            anyTime: $viewer->editsAny
                || ($viewer->correctsAny && ($viewer->addsNumbers || $entry->photoNumbers->isNotEmpty())),
            dataSecondsLeft: $viewer->editsRecent && $this->isInTime($entry->created_at)
                ? $this->secondsLeft($entry->created_at)
                : null,
            numberSecondsLeft: $ownNumbers->max(),
        );
    }

    private function closesAt(?CarbonInterface $savedAt): CarbonImmutable
    {
        return CarbonImmutable::instance($savedAt ?? CarbonImmutable::now())->addMinutes(self::EDIT_MINUTES);
    }

    private function secondsLeft(?CarbonInterface $savedAt): int
    {
        return max(0, $this->closesAt($savedAt)->getTimestamp() - CarbonImmutable::now()->getTimestamp());
    }

    private function isInTime(?CarbonInterface $savedAt): bool
    {
        return CarbonImmutable::now()->lessThanOrEqualTo($this->closesAt($savedAt));
    }
}
