<?php

namespace App\DataTransferObjects\Input;

use App\Enums\Locale;
use Spatie\LaravelData\Data;

/**
 * The logged-in user's language (PRD 00 D21, TDR-013).
 */
class UpdateLocaleData extends Data
{
    public function __construct(
        public Locale $locale,
    ) {}
}
