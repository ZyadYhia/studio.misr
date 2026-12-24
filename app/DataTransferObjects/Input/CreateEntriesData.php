<?php

namespace App\DataTransferObjects\Input;

use App\Enums\CaptionMode;
use Spatie\LaravelData\Data;

/**
 * One save of the customer form (PRD 01 D1-25 – D1-29): the number of
 * photos, same or different caption, and one caption (same) or one per
 * photo (different). `createdBy` is the logged-in user, the "عميل" account
 * for the tablet (schema.md `entries.created_by`).
 */
class CreateEntriesData extends Data
{
    /**
     * @param  list<CaptionData>  $captions
     */
    public function __construct(
        public int $photos,
        public CaptionMode $mode,
        public array $captions,
        public int $createdBy,
    ) {}
}
