<?php

namespace App\DataTransferObjects\Output;

use App\Enums\Permission;
use App\Enums\PermissionGroup;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

/**
 * One group of the roles screen's permission checklist (PRD 03 D3-54).
 */
#[TypeScript]
class PermissionGroupData extends Data
{
    /**
     * @param  list<Permission>  $permissions  In the design's order.
     */
    public function __construct(
        public PermissionGroup $group,
        public array $permissions,
    ) {}
}
