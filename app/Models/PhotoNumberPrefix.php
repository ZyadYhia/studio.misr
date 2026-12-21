<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\PhotoNumberPrefixFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * A photo number prefix from settings; at most one is the default
 * (schema.md `photo_number_prefixes`, PRD 02 D2-26, D2-39).
 *
 * @property int $id
 * @property string $value
 * @property bool $is_default
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['value', 'is_default'])]
class PhotoNumberPrefix extends Model
{
    /** @use HasFactory<PhotoNumberPrefixFactory> */
    use HasFactory;

    /**
     * Column defaults, matching the migration.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'is_default' => false,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
        ];
    }
}
