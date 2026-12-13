<?php

namespace App\Models;

use App\Enums\PrintAction;
use Carbon\CarbonImmutable;
use Database\Factories\PrintEventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One "printed" / "not printed" action, read by the owner report
 * (schema.md `print_events`, PRD 02 D2-34).
 *
 * @property int $id
 * @property int $entry_id
 * @property int $user_id
 * @property PrintAction $action
 * @property CarbonImmutable|null $created_at
 */
#[Fillable(['entry_id', 'user_id', 'action'])]
class PrintEvent extends Model
{
    /** @use HasFactory<PrintEventFactory> */
    use HasFactory;

    /**
     * The table has no `updated_at`: events are only ever added.
     */
    public const UPDATED_AT = null;

    /**
     * @return BelongsTo<Entry, $this>
     */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(Entry::class);
    }

    /**
     * The user who marked the entry.
     *
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'action' => PrintAction::class,
        ];
    }
}
