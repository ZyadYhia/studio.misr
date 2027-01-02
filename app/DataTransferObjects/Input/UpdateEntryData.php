<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * One save of the edit screen (PRD 02 D2-59 d). A part that was not sent is
 * null or empty and stays as saved.
 */
class UpdateEntryData extends Data
{
    /**
     * @param  int  $version  The entry's version the edit started from (PRD 02 D2-37).
     * @param  list<CorrectedPhotoNumberData>  $corrected
     * @param  list<AddedPhotoNumberData>  $added
     * @param  list<int>|null  $printed  IDs of the saved photo numbers that are printed; the other saved ones are not.
     */
    public function __construct(
        public int $entryId,
        public int $version,
        public EntryEditorData $editor,
        public ?EntryFieldsData $fields,
        public array $corrected,
        public array $added,
        public ?array $printed,
    ) {}
}
