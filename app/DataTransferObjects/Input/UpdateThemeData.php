<?php

namespace App\DataTransferObjects\Input;

use App\Enums\Theme;
use Spatie\LaravelData\Data;

/**
 * The logged-in user's light/dark choice; null follows the device
 * (design-system.md DS-3, DS-6, DS-7).
 */
class UpdateThemeData extends Data
{
    public function __construct(
        public ?Theme $theme,
    ) {}
}
