<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\SystemStatusFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * System state that must survive restarts, e.g. the last backup result
 * (schema.md `system_status`, TDR-016).
 *
 * @property int $id
 * @property string $key
 * @property array<string, mixed> $value
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['key', 'value'])]
class SystemStatus extends Model
{
    /** @use HasFactory<SystemStatusFactory> */
    use HasFactory;

    /**
     * The table has no `created_at`.
     */
    public const CREATED_AT = null;

    protected $table = 'system_status';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'value' => 'array',
        ];
    }
}
