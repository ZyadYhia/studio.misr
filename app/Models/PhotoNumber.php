<?php

namespace App\Models;

use App\Enums\PrintStatus;
use Carbon\CarbonImmutable;
use Database\Factories\PhotoNumberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * One photo number of an entry (schema.md `photo_numbers`). `full_number` is
 * written once from `prefix` + `number` and never recomputed (TDR-006).
 * Each photo has its own print status (PRD 02 D2-53).
 *
 * @property int $id
 * @property int $entry_id
 * @property string $prefix
 * @property string $number
 * @property string $full_number
 * @property int $assigned_by
 * @property PrintStatus $print_status
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['entry_id', 'prefix', 'number', 'full_number', 'assigned_by', 'print_status'])]
class PhotoNumber extends Model
{
    /** @use HasFactory<PhotoNumberFactory> */
    use HasFactory;

    /**
     * Column defaults, matching the migration.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'print_status' => 'not_printed',
    ];

    /**
     * @return BelongsTo<Entry, $this>
     */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(Entry::class);
    }

    /**
     * The user who added the photo number.
     *
     * @return BelongsTo<User, $this>
     */
    public function assigner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    /**
     * @return HasMany<PrintEvent, $this>
     */
    public function printEvents(): HasMany
    {
        return $this->hasMany(PrintEvent::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'print_status' => PrintStatus::class,
        ];
    }
}
