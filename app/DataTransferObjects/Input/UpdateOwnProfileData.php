<?php

namespace App\DataTransferObjects\Input;

use Spatie\LaravelData\Data;

/**
 * The logged-in user's new name and username (PRD 03 D3-33, D3-60).
 */
class UpdateOwnProfileData extends Data
{
    public function __construct(
        public string $name,
        public string $username,
    ) {}
}
