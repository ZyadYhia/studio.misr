<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One changed field of a history row (TDR-011). The page translates the
 * field's name and fixed values; free text is shown as stored (PRD 03 D3-53).
 */
#[TypeScript]
class ActivityChangeData extends Data
{
    /**
     * @param  string  $field  The stored field key, e.g. `is_active`.
     * @param  string|null  $old  The value before, null when there was none.
     * @param  string|null  $new  The value after, null when there is none.
     * @param  bool  $hidden  The user may not see the values, so they are not sent (PRD 03 D3-61).
     */
    public function __construct(
        public string $field,
        public ?string $old,
        public ?string $new,
        public bool $hidden,
    ) {}
}
