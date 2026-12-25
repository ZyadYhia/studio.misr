<?php

namespace App\DataTransferObjects\Output;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * Which cards "My account settings" shows (PRD 03 D3-60). The server checks
 * every save again (architecture.md §5).
 */
#[TypeScript]
class OwnAccountAbilitiesData extends Data
{
    /**
     * @param  bool  $editProfile  "Edit own name and username" (D3-33).
     * @param  bool  $changeLogin  "Change own login method and PIN / password" (D3-30).
     */
    public function __construct(
        public bool $editProfile,
        public bool $changeLogin,
    ) {}
}
