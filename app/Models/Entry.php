<?php

namespace App\Models;

use App\Enums\PrintStatus;
use Carbon\CarbonImmutable;
use Database\Factories\EntryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Facades\DB;
use Spatie\Activitylog\Models\Activity;

/**
 * One set of caption data (schema.md `entries`). Never deleted (PRD 00 D12).
 *
 * @property int $id
 * @property string|null $mobile
 * @property string $name
 * @property string|null $extra_1
 * @property string|null $extra_2
 * @property int $photos_expected
 * @property int $created_by
 * @property int $version
 * @property CarbonImmutable|null $created_at
 * @property CarbonImmutable|null $updated_at
 */
#[Fillable(['mobile', 'name', 'extra_1', 'extra_2', 'photos_expected', 'created_by'])]
class Entry extends Model
{
    /** @use HasFactory<EntryFactory> */
    use HasFactory;

    /**
     * Column defaults, matching the migration.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'photos_expected' => 1,
        'version' => 1,
    ];

    /**
     * The user who created the entry.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * @return HasMany<PhotoNumber, $this>
     */
    public function photoNumbers(): HasMany
    {
        return $this->hasMany(PhotoNumber::class);
    }

    /**
     * The print events of all the entry's photos.
     *
     * @return HasManyThrough<PrintEvent, PhotoNumber, $this>
     */
    public function printEvents(): HasManyThrough
    {
        return $this->hasManyThrough(PrintEvent::class, PhotoNumber::class);
    }

    /**
     * Entries that are printed: they have all their photo numbers and every
     * one of them is printed (PRD 02 D2-53, schema.md `entries`).
     *
     * @param  Builder<Entry>  $query
     */
    #[Scope]
    protected function printed(Builder $query): void
    {
        $query
            ->has('photoNumbers', '>=', DB::raw('entries.photos_expected'))
            ->whereDoesntHave('photoNumbers', fn (Builder $photos) => $photos->where('print_status', PrintStatus::NotPrinted));
    }

    /**
     * The entry's history in the activity log.
     *
     * @return MorphMany<Activity, $this>
     */
    public function activities(): MorphMany
    {
        return $this->morphMany(Activity::class, 'subject');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'photos_expected' => 'integer',
            'version' => 'integer',
        ];
    }
}
