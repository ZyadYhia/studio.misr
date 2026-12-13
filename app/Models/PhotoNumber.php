<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\PhotoNumberFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One photo number of an entry (schema.md `photo_numbers`). `full_number` is
 * written once from `prefix` + `number` and never recomputed (TDR-006).
 *
 * @property int $id
 * @property int $entry_id
 * @property string $prefix
 * @property string $number
 * @property string $full_number
 * @property int $assigned_by
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['entry_id', 'prefix', 'number', 'full_number', 'assigned_by'])]
class PhotoNumber extends Model
{
    /** @use HasFactory<PhotoNumberFactory> */
    use HasFactory;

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
}
